import { collectionOptions } from "@tanstack/db";
import { useDbClient } from "@tanstack/react-db";

import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { database } from "#/database/client";
import { QueryClient } from "@tanstack/query-core";

export interface Client {
	id: string;

	code: string;
	type: "COMPANY" | "INDIVIDUAL";
	isActive: boolean;

	displayName: string;
	legalName: string;

	ice: string;
	if: string;
	rc: string;
	rcCity: string;
	tp: string;
	cnssNumber: string;

	addressLine1: string;
	addressLine2: string;
	city: string;
	state: string;
	postalCode: string;
	countryCode: string;

	email: string;
	phone: string;
	mobile: string;
	website: string;

	createdAt?: Date;
	updatedAt?: Date;
}

const clientsCollection = collectionOptions("clients", (client) =>
	queryCollectionOptions<Client>({
		id: "clients",
		queryKey: ["clients"],
		queryFn: async () => {
			const result = await database.query("SELECT * FROM clients");
			return result as Client[];
		},
		queryClient: client.requireDependency<QueryClient>("queryClient"),
		getKey: (client) => client.id,
		onInsert: async ({ transaction, collection }) => {
			const { modified: newClient } = transaction.mutations[0];
			try {
				await database.query(
					`INSERT INTO clients (id, code, type, isActive, displayName, legalName, ice, if, rc, rcCity, tp, cnssNumber, email, phone, mobile, website, addressLine1, addressLine2, city, state, postalCode, countryCode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
					[
						newClient.id,
						newClient.code,
						newClient.type,
						newClient.isActive ? 1 : 0,
						newClient.displayName,
						newClient.legalName,
						newClient.ice,
						newClient.if,
						newClient.rc,
						newClient.rcCity,
						newClient.tp,
						newClient.cnssNumber,
						newClient.email,
						newClient.phone,
						newClient.mobile,
						newClient.website,
						newClient.addressLine1,
						newClient.addressLine2,
						newClient.city,
						newClient.state,
						newClient.postalCode,
						newClient.countryCode,
					],
				);
				await collection.utils.refetch();
			} catch (error) {
				console.error("Error inserting client:", error);
			}
		},
		onUpdate: async ({ transaction, collection }) => {
			const { original, modified } = transaction.mutations[0];
			await database.query(
				`UPDATE clients SET code = ?, type = ?, isActive = ?, displayName = ?, legalName = ?, ice = ?, if = ?, rc = ?, rcCity = ?, tp = ?, cnssNumber = ?, email = ?, phone = ?, mobile = ?, website = ?, addressLine1 = ?, addressLine2 = ?, city = ?, state = ?, postalCode = ?, countryCode = ? WHERE id = ?`,
				[
					modified.code,
					modified.type,
					modified.isActive ? 1 : 0,
					modified.displayName,
					modified.legalName,
					modified.ice,
					modified.if,
					modified.rc,
					modified.rcCity,
					modified.tp,
					modified.cnssNumber,
					modified.email,
					modified.phone,
					modified.mobile,
					modified.website,
					modified.addressLine1,
					modified.addressLine2,
					modified.city,
					modified.state,
					modified.postalCode,
					modified.countryCode,
					original.id,
				],
			);
			await collection.utils.refetch();
		},
		onDelete: async ({ transaction, collection }) => {
			const { original } = transaction.mutations[0];
			try {
				await database.query(`DELETE FROM clients WHERE id = ?`, [
					original.id,
				]);
				await collection.utils.refetch();
			} catch (error) {
				console.error("Error deleting client:", error);
			}
		},
	}),
);

export function useClientsCollection() {
	return useDbClient().collection(clientsCollection);
}
