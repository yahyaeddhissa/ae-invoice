import type { Workspace } from "./protocol";
import type { Vault } from "./vault";

/**
 * Each workspace has two files: its encrypted database, and this one, which is
 * readable without the password. Don't add anything sensitive to it.
 */
export interface WorkspaceFile {
	name: string;
	vault: Vault;
	/** File name of the database. Defaults to the workspace ID. */
	database?: string;
	lastBackupAt?: string;
}

const WORKSPACES_FOLDER = "workspaces";

async function getFolder() {
	const root = await navigator.storage.getDirectory();
	return root.getDirectoryHandle(WORKSPACES_FOLDER, { create: true });
}

function getDatabaseName({ database, vault }: WorkspaceFile) {
	return database ?? `${vault.workspaceId}.sqlite3`;
}

export function getDatabasePath(file: WorkspaceFile) {
	return `/${WORKSPACES_FOLDER}/${getDatabaseName(file)}`;
}

async function parse(handle: FileSystemFileHandle) {
	const file = await handle.getFile();
	// Left by a crash before the first write was done.
	if (file.size === 0) return undefined;
	return JSON.parse(await file.text()) as WorkspaceFile;
}

export async function listWorkspaces() {
	const workspaces: Workspace[] = [];
	for await (const handle of (await getFolder()).values()) {
		if (handle.kind !== "file" || !handle.name.endsWith(".json")) continue;
		const file = await parse(handle as FileSystemFileHandle);
		if (!file) continue;
		workspaces.push({ id: file.vault.workspaceId, name: file.name });
	}
	return workspaces.sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

/** @returns `undefined` if this device doesn't have the workspace. */
export async function findWorkspaceFile(id: string) {
	try {
		return await parse(
			await (await getFolder()).getFileHandle(`${id}.json`),
		);
	} catch (error) {
		if (error instanceof DOMException && error.name === "NotFoundError") {
			return undefined;
		}
		throw error;
	}
}

export async function readWorkspaceFile(id: string) {
	const file = await findWorkspaceFile(id);
	if (!file) throw new Error(`Workspace not found: ${id}`);
	return file;
}

/** Replaces the content only once it's fully written. */
async function writeFile(name: string, content: Blob) {
	const folder = await getFolder();
	const handle = await folder.getFileHandle(name, { create: true });
	try {
		await content.stream().pipeTo(await handle.createWritable());
	} catch (error) {
		const isNew = (await handle.getFile()).size === 0;
		if (isNew) await folder.removeEntry(name).catch(console.error);
		throw error;
	}
}

export function writeWorkspaceFile(file: WorkspaceFile) {
	return writeFile(
		`${file.vault.workspaceId}.json`,
		new Blob([JSON.stringify(file)]),
	);
}

export async function readDatabaseFile(file: WorkspaceFile) {
	const folder = await getFolder();
	return (await folder.getFileHandle(getDatabaseName(file))).getFile();
}

export function writeDatabaseFile(file: WorkspaceFile, content: Blob) {
	return writeFile(getDatabaseName(file), content);
}

export async function deleteDatabaseFiles(file: WorkspaceFile) {
	const folder = await getFolder();
	for (const suffix of ["", "-journal", "-wal"]) {
		await folder
			.removeEntry(getDatabaseName(file) + suffix)
			.catch((error: DOMException) => {
				if (error.name !== "NotFoundError") throw error;
			});
	}
}
