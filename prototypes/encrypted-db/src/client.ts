import type { Row } from "./encrypted-database";
import type { Request, RequestMessage, Response } from "./protocol";

/** Each client has its own worker, like each browser tab would. */
export class DatabaseClient {
	private readonly pending = new Map<number, (response: Response) => void>();
	private requestId = 0;

	constructor(
		private readonly worker = new Worker(
			new URL("./worker.ts", import.meta.url),
			{ type: "module" },
		),
	) {
		worker.onmessage = ({ data }: MessageEvent<Response>) => {
			this.pending.get(data.id)?.(data);
			this.pending.delete(data.id);
		};
	}

	private request<T>(request: Request) {
		const id = ++this.requestId;
		return new Promise<T>((resolve, reject) => {
			this.pending.set(id, (response) =>
				response.success
					? resolve(response.data as T)
					: reject(new Error(response.error)),
			);
			this.worker.postMessage({
				...request,
				id,
			} satisfies RequestMessage);
		});
	}

	open(path: string, key?: Uint8Array, migrate = true) {
		return this.request<void>({ type: "open", path, key, migrate });
	}

	query<T = Row>(sql: string, params?: unknown[]) {
		return this.request<T[]>({ type: "query", sql, params });
	}

	execute(sql: string, params?: unknown[]) {
		return this.request<void>({ type: "execute", sql, params });
	}

	encrypt(key: Uint8Array) {
		return this.request<void>({ type: "encrypt", key });
	}

	async close() {
		await this.request<void>({ type: "close" });
		this.worker.terminate();
	}

	/** Stops without closing the database, like a tab crash. */
	kill() {
		this.worker.terminate();
	}
}
