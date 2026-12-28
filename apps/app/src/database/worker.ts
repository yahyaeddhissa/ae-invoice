import { EncryptedDatabase } from "./encrypted-database";
import { migrate } from "./migration-runner";
import type {
	DatabaseRequest,
	DatabaseRequestMessage,
	DatabaseResponse,
	Workspace,
} from "./protocol";
import { changePassword, createVault, unlockVault } from "./vault";
import {
	deleteWorkspaceFiles,
	getDatabasePath,
	listWorkspaces,
	readWorkspaceFile,
	writeWorkspaceFile,
	type WorkspaceFile,
} from "./workspace-files";

let database: EncryptedDatabase | undefined;

/** A new workspace whose file isn't written yet. */
let draft: WorkspaceFile | undefined;

async function closeDatabase() {
	const current = database;
	database = undefined;
	await current?.close();
}

async function openDatabase(
	workspaceId: string,
	key: Uint8Array,
	create = false,
) {
	await closeDatabase();
	const opened = await EncryptedDatabase.open({
		path: getDatabasePath(workspaceId),
		key,
		create,
	});
	try {
		await migrate(opened);
	} catch (error) {
		await opened.close();
		throw error;
	}
	database = opened;
}

async function createWorkspace(workspace: Workspace, password: string) {
	const { vault, dataKey, recoveryCode } = await createVault(
		workspace.id,
		password,
	);
	draft = { name: workspace.name, vault };
	await openDatabase(workspace.id, dataKey, true);
	return recoveryCode;
}

async function saveWorkspace() {
	if (!draft) throw new Error("There is no workspace to save");
	await writeWorkspaceFile(draft);
	draft = undefined;
}

async function discardWorkspace() {
	if (!draft) return;
	const { workspaceId } = draft.vault;
	draft = undefined;
	await closeDatabase();
	await deleteWorkspaceFiles(workspaceId);
}

async function unlock(workspaceId: string, password: string) {
	const { vault } = await readWorkspaceFile(workspaceId);
	await openDatabase(
		workspaceId,
		await unlockVault(vault, "password", password),
	);
}

async function resetPassword(
	workspaceId: string,
	recoveryCode: string,
	password: string,
) {
	const file = await readWorkspaceFile(workspaceId);
	const dataKey = await unlockVault(file.vault, "recovery", recoveryCode);
	await openDatabase(workspaceId, dataKey);
	await writeWorkspaceFile({
		...file,
		vault: await changePassword(file.vault, dataKey, password),
	});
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
		case "lock":
			return closeDatabase();
	}

	if (!database) throw new Error("The database is locked");
	if (request.type === "transaction") {
		return database.runTransaction(request.statements);
	}
	const rows = await database.run(request.sql, request.params);
	return request.type === "query" ? rows : undefined;
}

// The engine is asynchronous, so requests have to wait for each other.
let queue = Promise.resolve();

self.onmessage = ({ data: request }: MessageEvent<DatabaseRequestMessage>) => {
	queue = queue.then(async () => {
		const response: DatabaseResponse = { id: request.id, success: false };

		try {
			response.data = await handle(request);
			response.success = true;
		} catch (error) {
			response.error =
				error instanceof Error
					? { name: error.name, message: error.message }
					: { name: "Error", message: String(error) };
		}

		self.postMessage(response);
	});
};
