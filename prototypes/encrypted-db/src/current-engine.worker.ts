import sqlite3InitModule from "@sqlite.org/sqlite-wasm";

import { migrate } from "../../../apps/app/src/database/migration-runner";
import type { RequestMessage, Response } from "./protocol";

/** The app's current, unencrypted engine, to convert from and compare with. */
let database: any;

async function handle(request: RequestMessage) {
	if (request.type === "open") {
		const sqlite3 = await sqlite3InitModule();
		database = new sqlite3.oo1.OpfsDb(request.path);
		await migrate(database);
	} else if (request.type === "close") {
		database.close();
	} else if (request.type !== "encrypt") {
		return database.exec({
			sql: request.sql,
			bind: request.params?.length ? request.params : undefined,
			rowMode: "object",
			returnValue: "resultRows",
		});
	}
}

let queue = Promise.resolve();

self.onmessage = ({ data: request }: MessageEvent<RequestMessage>) => {
	queue = queue.then(async () => {
		const response: Response = { id: request.id, success: false };
		try {
			response.data = await handle(request);
			response.success = true;
		} catch (error) {
			response.error =
				error instanceof Error ? error.message : String(error);
		}
		self.postMessage(response);
	});
};
