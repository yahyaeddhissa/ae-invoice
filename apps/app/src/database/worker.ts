import sqlite3InitModule from "@sqlite.org/sqlite-wasm";

import type { DatabaseRequest, DatabaseResponse } from "./protocol";
import { migrate } from "./migration-runner";

let database: any;

const ready = (async () => {
	const sqlite3 = await sqlite3InitModule();

	database = new sqlite3.oo1.OpfsDb("/ae-invoice.sqlite3");

	await migrate(database);
})();

self.onmessage = async (event: MessageEvent<DatabaseRequest>) => {
	const request = event.data;

	const response: DatabaseResponse = {
		id: request.id,
		success: false,
	};

	try {
		await ready;

		if (request.type === "query") {
			const rows: Record<string, unknown>[] = [];

			database.exec({
				sql: request.sql,
				bind: request.params ?? [],
				rowMode: "object",
				resultRows: rows,
			});

			response.success = true;
			response.data = rows;
		}

		if (request.type === "execute") {
			database.exec({
				sql: request.sql,
				bind: request.params ?? [],
			});

			response.success = true;
		}
	} catch (error) {
		response.error = error instanceof Error ? error.message : String(error);
	}

	self.postMessage(response);
};
