export type DatabaseRequest =
	| {
			id: number;
			type: "query";
			sql: string;
			params?: unknown[];
	  }
	| {
			id: number;
			type: "execute";
			sql: string;
			params?: unknown[];
	  };

export type DatabaseResponse = {
	id: number;
	success: boolean;
	data?: unknown;
	error?: string;
};
