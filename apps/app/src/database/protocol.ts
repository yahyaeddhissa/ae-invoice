export interface Workspace {
	id: string;
	name: string;
}

export interface Backup {
	content: Blob;
	name: string;
	createdAt: string;
}

export interface BackupInfo {
	workspace: Workspace;
	createdAt: string;
	/** Restoring it replaces what's on this device. */
	isOnDevice: boolean;
}

export type BackupSecret =
	| { method: "password"; password: string }
	| { method: "recovery"; recoveryCode: string; newPassword: string };

export interface Statement {
	sql: string;
	params?: unknown[];
}

export type DatabaseRequest =
	| { type: "listWorkspaces" }
	| { type: "createWorkspace"; workspace: Workspace; password: string }
	| { type: "saveWorkspace" }
	| { type: "discardWorkspace" }
	| { type: "unlock"; workspaceId: string; password: string }
	| {
			type: "resetPassword";
			workspaceId: string;
			recoveryCode: string;
			password: string;
	  }
	| { type: "updatePassword"; currentPassword: string; newPassword: string }
	| { type: "lock" }
	| { type: "renameWorkspace"; name: string }
	| { type: "createBackup" }
	| { type: "getLastBackupDate" }
	| { type: "inspectBackup"; file: Blob }
	| { type: "restoreBackup"; file: Blob; secret: BackupSecret }
	| { type: "query"; sql: string; params?: unknown[] }
	| { type: "execute"; sql: string; params?: unknown[] }
	| { type: "transaction"; statements: Statement[] };

export type DatabaseRequestMessage = DatabaseRequest & { id: number };

/** Every tab of the app listens here, because each one has its own cache. */
export const DATA_CHANNEL = "ae-invoice:data";

/** `tables` contains `"*"` when everything may have changed. */
export interface DataChange {
	tables: string[];
}

export type DatabaseResponse = {
	id: number;
	success: boolean;
	data?: unknown;
	error?: { name: string; message: string };
};
