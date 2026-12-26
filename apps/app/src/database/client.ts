import type { DatabaseRequest, DatabaseResponse } from "./protocol";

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
				promise.reject(new Error(response.error ?? "Database error"));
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

function request<T>(
	type: DatabaseRequest["type"],
	sql: string,
	params: unknown[] = [],
): Promise<T> {
	const currentWorker = getWorker();
	const id = ++requestId;

	return new Promise((resolve, reject) => {
		pending.set(id, {
			resolve: resolve as (value: unknown) => void,
			reject,
		});

		currentWorker.postMessage({
			id,
			type,
			sql,
			params,
		} satisfies DatabaseRequest);
	});
}

export const database = {
	query<T>(sql: string, params: unknown[] = []) {
		return request<T[]>("query", sql, params);
	},

	execute(sql: string, params: unknown[] = []) {
		return request<void>("execute", sql, params);
	},
};
