import { DbClient } from "@tanstack/db";
import { getQueryClient } from "./get-query-client";

let dbClient: DbClient;

export function getDbClient() {
	if (!dbClient) {
		dbClient = new DbClient({
			queryClient: getQueryClient(),
		});
	}
	return dbClient;
}
