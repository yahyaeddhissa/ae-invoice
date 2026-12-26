import { database } from "#/database/client";
import { getQueryClient } from "#/utils/get-query-client";
import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";

export interface User {
	id: string;

	firstName: string;
	lastName: string;

	email: string;
	phone: string;
	website?: string;
}

export function createUsersCollection() {
	return createCollection(
		queryCollectionOptions<User, string>({
			id: "users",
			getKey: (user) => user.id,
			queryKey: ["users"],
			queryFn: async () => {
				return database.query("SELECT * FROM users");
			},
			queryClient: getQueryClient(),
		}),
	);
}
