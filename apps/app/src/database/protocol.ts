export interface Workspace {
	id: string;
	name: string;
}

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
	| { type: "lock" }
	| { type: "query"; sql: string; params?: unknown[] }
	| { type: "execute"; sql: string; params?: unknown[] }
	| { type: "transaction"; statements: Statement[] };

export type DatabaseRequestMessage = DatabaseRequest & { id: number };

export type DatabaseResponse = {
	id: number;
	success: boolean;
	data?: unknown;
	error?: { name: string; message: string };
};
