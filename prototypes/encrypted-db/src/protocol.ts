export type Request =
	| { type: "open"; path: string; key?: Uint8Array; migrate?: boolean }
	| { type: "encrypt"; key: Uint8Array }
	| { type: "query" | "execute"; sql: string; params?: unknown[] }
	| { type: "close" };

export type RequestMessage = Request & { id: number };

export interface Response {
	id: number;
	success: boolean;
	data?: unknown;
	error?: string;
}
