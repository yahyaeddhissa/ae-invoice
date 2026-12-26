import { QueryClient } from "@tanstack/query-core";

let queryClient: QueryClient;

export function getQueryClient() {
	if (!queryClient) {
		queryClient = new QueryClient();
	}
	return queryClient;
}
