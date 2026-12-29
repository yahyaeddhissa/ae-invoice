import { BackupError, readBackup, writeBackup } from "./backup";
import { EncryptedDatabase } from "./encrypted-database";
import { migrate, NewerVersionError } from "./migration-runner";
import {
	DATA_CHANNEL,
	type Backup,
	type BackupInfo,
	type BackupSecret,
	type DatabaseRequest,
	type DatabaseRequestMessage,
	type DatabaseResponse,
	type DataChange,
	type Workspace,
} from "./protocol";
import { changePassword, createVault, unlockVault } from "./vault";
import {
	deleteDatabaseFiles,
	findWorkspaceFile,
	getDatabasePath,
	listWorkspaces,
	readDatabaseFile,
	readWorkspaceFile,
	writeDatabaseFile,
	writeWorkspaceFile,
	type WorkspaceFile,
} from "./workspace-files";

let database: EncryptedDatabase | undefined;
let openWorkspaceId: string | undefined;

/** A new workspace whose file isn't written yet. */
let draft: WorkspaceFile | undefined;

async function closeDatabase() {
	const current = database;
	database = undefined;
	openWorkspaceId = undefined;
	await current?.close();
}

async function startUsing(file: WorkspaceFile, opened: EncryptedDatabase) {
	try {
		await migrate(opened);
	} catch (error) {
		await opened.close();
		throw error;
	}
	database = opened;
	openWorkspaceId = file.vault.workspaceId;
}

async function openDatabase(
	file: WorkspaceFile,
	key: Uint8Array,
	create = false,
) {
	await closeDatabase();
	const path = getDatabasePath(file);
	await startUsing(file, await EncryptedDatabase.open({ path, key, create }));
}

async function createWorkspace(workspace: Workspace, password: string) {
	const { vault, dataKey, recoveryCode } = await createVault(
		workspace.id,
		password,
	);
	draft = { name: workspace.name, vault };
	await openDatabase(draft, dataKey, true);
	return recoveryCode;
}

async function saveWorkspace() {
	if (!draft) throw new Error("There is no workspace to save");
	await writeWorkspaceFile(draft);
	draft = undefined;
}

async function discardWorkspace() {
	if (!draft) return;
	const file = draft;
	draft = undefined;
	await closeDatabase();
	await deleteDatabaseFiles(file);
}

async function unlock(workspaceId: string, password: string) {
	const file = await readWorkspaceFile(workspaceId);
	await openDatabase(
		file,
		await unlockVault(file.vault, "password", password),
	);
}

async function resetPassword(
	workspaceId: string,
	recoveryCode: string,
	password: string,
) {
	const file = await readWorkspaceFile(workspaceId);
	const dataKey = await unlockVault(file.vault, "recovery", recoveryCode);
	await openDatabase(file, dataKey);
	await writeWorkspaceFile({
		...file,
		vault: await changePassword(file.vault, dataKey, password),
	});
}

async function updatePassword(currentPassword: string, newPassword: string) {
	const file = await readOpenWorkspaceFile();
	const dataKey = await unlockVault(file.vault, "password", currentPassword);
	await writeWorkspaceFile({
		...file,
		vault: await changePassword(file.vault, dataKey, newPassword),
	});
}

async function renameWorkspace(name: string) {
	const file = await readOpenWorkspaceFile();
	await writeWorkspaceFile({ ...file, name });
}

function readOpenWorkspaceFile() {
	if (!openWorkspaceId) throw new Error("The database is locked");
	return readWorkspaceFile(openWorkspaceId);
}

async function createBackup(db: EncryptedDatabase): Promise<Backup> {
	const file = await readOpenWorkspaceFile();
	const createdAt = new Date().toISOString();
	// Keeps other tabs from writing during the copy.
	await db.run("BEGIN IMMEDIATE");
	let content: Blob;
	try {
		content = await writeBackup(
			file,
			await readDatabaseFile(file),
			createdAt,
		);
	} finally {
		await db.run("ROLLBACK");
	}
	await writeWorkspaceFile({ ...file, lastBackupAt: createdAt });
	return { content, name: file.name, createdAt };
}

async function inspectBackup(file: Blob): Promise<BackupInfo> {
	const { name, vault, createdAt } = await readBackup(file);
	return {
		workspace: { id: vault.workspaceId, name },
		createdAt,
		isOnDevice: (await findWorkspaceFile(vault.workspaceId)) !== undefined,
	};
}

/** Opens a database that was just copied from a backup. */
async function openRestored(file: WorkspaceFile, key: Uint8Array) {
	await closeDatabase();
	let opened: EncryptedDatabase;
	try {
		opened = await EncryptedDatabase.open({
			path: getDatabasePath(file),
			key,
			// The engine needs other files next to the database, which aren't
			// part of a backup.
			create: true,
		});
	} catch (error) {
		console.error("Error opening the backup:", error);
		throw BackupError.damaged();
	}
	if (!(await opened.isIntact())) {
		await opened.close();
		throw BackupError.damaged();
	}
	try {
		await startUsing(file, opened);
	} catch (error) {
		throw error instanceof NewerVersionError
			? BackupError.newerVersion()
			: error;
	}
}

async function restoreBackup(backupFile: Blob, secret: BackupSecret) {
	const backup = await readBackup(backupFile);
	const { workspaceId } = backup.vault;
	const dataKey = await unlockVault(
		backup.vault,
		secret.method,
		secret.method === "password" ? secret.password : secret.recoveryCode,
	);
	const file: WorkspaceFile = {
		name: backup.name,
		vault:
			secret.method === "recovery"
				? await changePassword(
						backup.vault,
						dataKey,
						secret.newPassword,
					)
				: backup.vault,
		// A new name, so that the current database is kept until the end. The
		// engine only accepts paths of up to 64 characters.
		database: `${crypto.randomUUID()}.sqlite3`,
		lastBackupAt: backup.createdAt,
	};
	const previousFile = await findWorkspaceFile(workspaceId);

	try {
		await writeDatabaseFile(file, backup.database);
		await openRestored(file, dataKey);
		await writeWorkspaceFile(file);
	} catch (error) {
		await closeDatabase();
		await deleteDatabaseFiles(file).catch(console.error);
		if (error instanceof Error && error.name === "QuotaExceededError") {
			throw new BackupError(
				"Il n'y a pas assez d'espace libre sur cet appareil.",
			);
		}
		throw error;
	}

	if (previousFile) {
		await deleteDatabaseFiles(previousFile).catch(console.error);
	}
}

async function handle(request: DatabaseRequest) {
	switch (request.type) {
		case "listWorkspaces":
			return listWorkspaces();
		case "createWorkspace":
			return createWorkspace(request.workspace, request.password);
		case "saveWorkspace":
			return saveWorkspace();
		case "discardWorkspace":
			return discardWorkspace();
		case "unlock":
			return unlock(request.workspaceId, request.password);
		case "resetPassword":
			return resetPassword(
				request.workspaceId,
				request.recoveryCode,
				request.password,
			);
		case "updatePassword":
			return updatePassword(request.currentPassword, request.newPassword);
		case "lock":
			return closeDatabase();
		case "inspectBackup":
			return inspectBackup(request.file);
		case "restoreBackup":
			return restoreBackup(request.file, request.secret);
		case "renameWorkspace":
			return renameWorkspace(request.name);
		case "getLastBackupDate":
			return (await readOpenWorkspaceFile()).lastBackupAt;
	}

	if (!database) throw new Error("The database is locked");
	if (request.type === "createBackup") return createBackup(database);
	if (request.type === "transaction") {
		return database.runTransaction(request.statements);
	}
	const rows = await database.run(request.sql, request.params);
	return request.type === "query" ? rows : undefined;
}

// The engine is asynchronous, so requests have to wait for each other.
let queue = Promise.resolve();

const changes = new BroadcastChannel(DATA_CHANNEL);

self.onmessage = ({ data: request }: MessageEvent<DatabaseRequestMessage>) => {
	queue = queue.then(async () => {
		const response: DatabaseResponse = { id: request.id, success: false };

		// Forgets the rows that an earlier request changed before failing.
		database?.takeChangedTables();

		try {
			response.data = await handle(request);
			response.success = true;
		} catch (error) {
			response.error =
				error instanceof Error
					? { name: error.name, message: error.message }
					: { name: "Error", message: String(error) };
		}

		if (response.success) {
			const tables =
				request.type === "restoreBackup"
					? ["*"]
					: (database?.takeChangedTables() ?? []);
			if (tables.length > 0) {
				changes.postMessage({ tables } satisfies DataChange);
			}
		}

		self.postMessage(response);
	});
};
