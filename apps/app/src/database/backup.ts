import { isVault } from "./vault";
import type { WorkspaceFile } from "./workspace-files";

/**
 * Format of a backup: this text, the length of the header (4 bytes), the header
 * as JSON, then the database, still encrypted.
 */
const SIGNATURE = "AE-INVOICE BACKUP\n";
const HEADER_START = SIGNATURE.length + 4;
const MAX_HEADER_LENGTH = 64 * 1024;
const CHUNK_SIZE = 8 * 1024 * 1024;

interface BackupHeader {
	version: 1;
	createdAt: string;
	databaseSize: number;
	name: string;
	vault: WorkspaceFile["vault"];
}

/** The message can be shown to the user. */
export class BackupError extends Error {
	override name = "BackupError";

	static damaged() {
		return new BackupError("Cette sauvegarde est endommagée.");
	}

	static newerVersion() {
		return new BackupError(
			"Cette sauvegarde vient d'une version plus récente de l'application.",
		);
	}
}

/** The database must not change until this is done. */
export async function writeBackup(
	{ name, vault }: WorkspaceFile,
	database: File,
	createdAt: string,
) {
	const header: BackupHeader = {
		version: 1,
		createdAt,
		databaseSize: database.size,
		name,
		vault,
	};
	const headerBytes = new TextEncoder().encode(JSON.stringify(header));
	const length = new DataView(new ArrayBuffer(4));
	length.setUint32(0, headerBytes.length);

	// Copied in chunks, since the file can't be read any more once the database
	// changes, and browsers can keep blobs out of memory.
	const chunks: Blob[] = [];
	for (let start = 0; start < database.size; start += CHUNK_SIZE) {
		const chunk = database.slice(start, start + CHUNK_SIZE);
		chunks.push(new Blob([await chunk.arrayBuffer()]));
	}
	return new Blob([SIGNATURE, length.buffer, headerBytes, ...chunks]);
}

function isHeader(value: unknown): value is BackupHeader {
	if (typeof value !== "object" || value === null) return false;
	const header = value as Partial<Record<keyof BackupHeader, unknown>>;
	return (
		typeof header.createdAt === "string" &&
		!Number.isNaN(Date.parse(header.createdAt)) &&
		typeof header.databaseSize === "number" &&
		typeof header.name === "string" &&
		isVault(header.vault)
	);
}

/** Doesn't check the database, which needs the password. */
export async function readBackup(file: Blob) {
	const start = await file.slice(0, HEADER_START).arrayBuffer();
	const signature = new TextDecoder().decode(
		start.slice(0, SIGNATURE.length),
	);
	if (signature !== SIGNATURE || start.byteLength < HEADER_START) {
		throw new BackupError(
			"Ce fichier n'est pas une sauvegarde AE-Invoice.",
		);
	}

	const headerLength = new DataView(start).getUint32(SIGNATURE.length);
	if (headerLength > MAX_HEADER_LENGTH) throw BackupError.damaged();
	const databaseStart = HEADER_START + headerLength;

	let header: unknown;
	try {
		header = JSON.parse(
			await file.slice(HEADER_START, databaseStart).text(),
		);
	} catch {
		throw BackupError.damaged();
	}
	const version = (header as Partial<BackupHeader> | null)?.version;
	if (typeof version === "number" && version > 1) {
		throw BackupError.newerVersion();
	}

	const database = file.slice(databaseStart);
	if (!isHeader(header) || header.databaseSize !== database.size) {
		throw BackupError.damaged();
	}
	const { name, vault, createdAt } = header;
	return { name, vault, createdAt, database };
}
