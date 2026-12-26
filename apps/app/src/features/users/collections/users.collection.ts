import { database } from "#/database/client";
import { collectionOptions } from "@tanstack/db";
import { QueryClient } from "@tanstack/query-core";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { useDbClient } from "@tanstack/react-db";

export type ActivityCategory = "COMMERCIAL_INDUSTRIAL_ARTISANAL" | "SERVICES";

export interface User {
	id: string;

	firstName: string;
	lastName: string;

	cnie: string;
	ice: string;
	if: string;
	tp: string;
	cnssNumber: string;

	rnaeNumber: string;
	/** `YYYY-MM-DD` */
	registrationDate: string;
	activityCategory: ActivityCategory;
	activityLabel: string;

	email: string;
	phone: string;
	website?: string;

	addressLine1: string;
	addressLine2: string;
	city: string;

	createdAt?: string;
	updatedAt?: string;
}

const usersCollection = collectionOptions("users", (client) =>
	queryCollectionOptions<User, string>({
		id: "users",
		queryKey: ["users"],
		queryFn: async () => {
			return database.query("SELECT * FROM users");
		},
		queryClient: client.requireDependency<QueryClient>("queryClient"),
		getKey: (user) => user.id,
		onInsert: async ({ transaction, collection }) => {
			const { modified: newUser } = transaction.mutations[0];

			await database.query(
				"INSERT INTO users (id, firstName, lastName, cnie, ice, if, tp, cnssNumber, rnaeNumber, registrationDate, activityCategory, activityLabel, email, phone, website, addressLine1, addressLine2, city, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
				[
					newUser.id,
					newUser.firstName,
					newUser.lastName,
					newUser.cnie,
					newUser.ice,
					newUser.if,
					newUser.tp,
					newUser.cnssNumber,
					newUser.rnaeNumber,
					newUser.registrationDate,
					newUser.activityCategory,
					newUser.activityLabel,
					newUser.email,
					newUser.phone,
					newUser.website,
					newUser.addressLine1,
					newUser.addressLine2,
					newUser.city,
					newUser.createdAt,
					newUser.updatedAt,
				],
			);

			await collection.utils.refetch();
		},
		onUpdate: async ({ transaction, collection }) => {
			const { modified: updatedUser } = transaction.mutations[0];

			await database.query(
				"UPDATE users SET firstName = ?, lastName = ?, cnie = ?, ice = ?, if = ?, tp = ?, cnssNumber = ?, rnaeNumber = ?, registrationDate = ?, activityCategory = ?, activityLabel = ?, email = ?, phone = ?, website = ?, addressLine1 = ?, addressLine2 = ?, city = ?, createdAt = ?, updatedAt = ? WHERE id = ?",
				[
					updatedUser.firstName,
					updatedUser.lastName,
					updatedUser.cnie,
					updatedUser.ice,
					updatedUser.if,
					updatedUser.tp,
					updatedUser.cnssNumber,
					updatedUser.rnaeNumber,
					updatedUser.registrationDate,
					updatedUser.activityCategory,
					updatedUser.activityLabel,
					updatedUser.email,
					updatedUser.phone,
					updatedUser.website,
					updatedUser.addressLine1,
					updatedUser.addressLine2,
					updatedUser.city,
					updatedUser.createdAt,
					updatedUser.updatedAt,
					updatedUser.id,
				],
			);
			await collection.utils.refetch();
		},
		onDelete: async ({ transaction, collection }) => {
			const { modified: deletedUser } = transaction.mutations[0];

			await database.query("DELETE FROM users WHERE id = ?", [
				deletedUser.id,
			]);
			await collection.utils.refetch();
		},
	}),
);

export function useUsersCollection() {
	return useDbClient().collection(usersCollection);
}
