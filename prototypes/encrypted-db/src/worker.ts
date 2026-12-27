import { EncryptedDatabase } from "./encrypted-database";
import type { RequestMessage, Response } from "./protocol";

let database: EncryptedDatabase | undefined;

async function handle(request: RequestMessage) {
	if (request.type === "open") {
		database = await EncryptedDatabase.open(request.path, request.key);
		if (request.migrate) await database.migrate();
		return;
	}
	if (!database) throw new Error("The database is locked");
	if (request.type === "encrypt") return database.encrypt(request.key);
	if (request.type === "close") {
		await database.close();
		database = undefined;
		return;
	}
	const rows = await database.run(request.sql, request.params);
	return request.type === "query" ? rows : undefined;
}

// This engine is asynchronous, so requests have to wait for each other.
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
