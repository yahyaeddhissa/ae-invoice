import type {
	Backup,
	BackupInfo,
	BackupSecret,
	DatabaseRequest,
	DatabaseRequestMessage,
	DatabaseResponse,
	Statement,
	Workspace,
} from "./protocol";

export type { BackupInfo, BackupSecret, Workspace } from "./protocol";

let worker: Worker | undefined;
let requestId = 0;

const pending = new Map<
	number,
	{
		resolve: (value: unknown) => void;
		reject: (error: Error) => void;
	}
>();

function getWorker() {
	if (typeof window === "undefined") {
		throw new Error("SQLite is only available in the browser");
	}

	if (!worker) {
		worker = new Worker(new URL("./worker.ts", import.meta.url), {
			type: "module",
		});

		worker.onmessage = (event: MessageEvent<DatabaseResponse>) => {
			const response = event.data;
			const promise = pending.get(response.id);

			if (!promise) return;

			pending.delete(response.id);

			if (response.success) {
				promise.resolve(response.data);
			} else {
				// Errors lose their class on the way here, but keep their name.
				const error = new Error(
					response.error?.message ?? "Database error",
				);
				error.name = response.error?.name ?? "Error";
				promise.reject(error);
			}
		};

		worker.onerror = (event) => {
			const error = new Error(event.message);

			for (const promise of pending.values()) {
				promise.reject(error);
			}

			pending.clear();
		};
	}

	return worker;
}

function request<T>(request: DatabaseRequest): Promise<T> {
	const currentWorker = getWorker();
	const id = ++requestId;

	return new Promise((resolve, reject) => {
		pending.set(id, {
			resolve: resolve as (value: unknown) => void,
			reject,
		});

		currentWorker.postMessage({
			...request,
			id,
		} satisfies DatabaseRequestMessage);
	});
}

/** Whether a password or recovery code was wrong. */
export function isWrongSecretError(error: unknown) {
	return error instanceof Error && error.name === "WrongSecretError";
}

/** Whether the message explains to the user why a backup can't be restored. */
export function isBackupError(error: unknown): error is Error {
	return error instanceof Error && error.name === "BackupError";
}

export const database = {
	query<T>(sql: string, params: unknown[] = []) {
		return request<T[]>({ type: "query", sql, params });
	},

	execute(sql: string, params: unknown[] = []) {
		return request<void>({ type: "execute", sql, params });
	},

	/** Runs all the statements, or none of them if one fails. */
	transaction(statements: Statement[]) {
		return request<void>({ type: "transaction", statements });
	},

	listWorkspaces() {
		return request<Workspace[]>({ type: "listWorkspaces" });
	},

	/**
	 * Creates and opens the database of a new workspace, and returns its recovery
	 * code. The workspace is only kept after calling `saveWorkspace`.
	 */
	createWorkspace(workspace: Workspace, password: string) {
		return request<string>({
			type: "createWorkspace",
			workspace,
			password,
		});
	},

	saveWorkspace() {
		return request<void>({ type: "saveWorkspace" });
	},

	discardWorkspace() {
		return request<void>({ type: "discardWorkspace" });
	},

	unlock(workspaceId: string, password: string) {
		return request<void>({ type: "unlock", workspaceId, password });
	},

	/** Also unlocks the database. The recovery code stays valid. */
	resetPassword(workspaceId: string, recoveryCode: string, password: string) {
		return request<void>({
			type: "resetPassword",
			workspaceId,
			recoveryCode,
			password,
		});
	},

	/** Checks the current password. The database stays open with the same key. */
	updatePassword(currentPassword: string, newPassword: string) {
		return request<void>({
			type: "updatePassword",
			currentPassword,
			newPassword,
		});
	},

	lock() {
		return request<void>({ type: "lock" });
	},

	/**
	 * Stops the worker. Its file locks are released at once, so that the next
	 * page can open the workspace without waiting for this one to go away.
	 */
	terminate() {
		worker?.terminate();
		worker = undefined;
		pending.clear();
	},

	/** Changes the name listed on the login screen. */
	renameWorkspace(name: string) {
		return request<void>({ type: "renameWorkspace", name });
	},

	createBackup() {
		return request<Backup>({ type: "createBackup" });
	},

	getLastBackupDate() {
		return request<string | undefined>({ type: "getLastBackupDate" });
	},

	/** Reads what's visible without the password. */
	inspectBackup(file: Blob) {
		return request<BackupInfo>({ type: "inspectBackup", file });
	},

	/**
	 * Replaces the workspace if it's already on this device, then unlocks it.
	 * Nothing changes if the backup can't be opened.
	 */
	restoreBackup(file: Blob, secret: BackupSecret) {
		return request<void>({ type: "restoreBackup", file, secret });
	},
};
