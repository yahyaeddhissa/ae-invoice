import { subscribeToDataChanges } from "#/database/changes";
import { QueryClient } from "@tanstack/query-core";

let queryClient: QueryClient;

export function getQueryClient() {
	if (!queryClient) {
		queryClient = new QueryClient();
		subscribeToDataChanges((tables) => {
			void queryClient.invalidateQueries({
				predicate: ({ queryKey }) =>
					tables.includes("*") ||
					tables.includes(String(queryKey[0])),
			});
		});
	}
	return queryClient;
}
