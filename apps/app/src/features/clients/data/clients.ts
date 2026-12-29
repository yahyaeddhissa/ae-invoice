import { database } from "#/database/client";
import { createSqlTableSource, type Row } from "#/database/table-source";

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

export type ClientInput = Omit<Client, "id" | "createdAt" | "updatedAt">;

const writableColumns = [
	"code",
	"type",
	"isActive",
	"displayName",
	"legalName",
	"ice",
	"if",
	"rc",
	"rcCity",
	"tp",
	"cnssNumber",
	"email",
	"phone",
	"mobile",
	"website",
	"addressLine1",
	"addressLine2",
	"city",
	"state",
	"postalCode",
	"countryCode",
] as const satisfies readonly (keyof ClientInput)[];

function toParams(input: ClientInput) {
	return writableColumns.map((column) =>
		column === "isActive" ? (input.isActive ? 1 : 0) : input[column],
	);
}

/** SQLite's CURRENT_TIMESTAMP is UTC, written as `YYYY-MM-DD HH:MM:SS`. */
function toDate(value: unknown) {
	return typeof value === "string"
		? new Date(`${value.replace(" ", "T")}Z`)
		: undefined;
}

function toClient(row: Row): Client {
	return {
		...(row as unknown as Omit<
			Client,
			"isActive" | "createdAt" | "updatedAt"
		>),
		isActive: row.isActive === 1,
		createdAt: toDate(row.createdAt),
		updatedAt: toDate(row.updatedAt),
	};
}

export const clientsSource = createSqlTableSource<Client>({
	table: "clients",
	select: [
		"id",
		"code",
		"type",
		"isActive",
		"displayName",
		"legalName",
		"ice",
		"if",
		"rc",
		"rcCity",
		"tp",
		"cnssNumber",
		"email",
		"phone",
		"mobile",
		"website",
		"addressLine1",
		"addressLine2",
		"city",
		"state",
		"postalCode",
		"countryCode",
		"createdAt",
		"updatedAt",
	].join(", "),
	sortable: {
		displayName: "displayName COLLATE NOCASE",
		code: "code COLLATE NOCASE",
		ice: "ice",
		city: "city COLLATE NOCASE",
		createdAt: "createdAt",
	},
	searchable: ["displayName", "code", "ice"],
	defaultSort: { column: "displayName", direction: "asc" },
	mapRow: toClient,
});

export async function insertClient(input: ClientInput) {
	const columns = writableColumns.join(", ");
	const placeholders = writableColumns.map(() => "?").join(", ");

	await database.execute(
		`INSERT INTO clients (id, ${columns}) VALUES (?, ${placeholders})`,
		[crypto.randomUUID(), ...toParams(input)],
	);
}

export async function updateClient(id: string, input: ClientInput) {
	const assignments = writableColumns
		.map((column) => `${column} = ?`)
		.join(", ");

	await database.execute(
		`UPDATE clients SET ${assignments}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
		[...toParams(input), id],
	);
}

export async function deleteClient(id: string) {
	await database.execute(`DELETE FROM clients WHERE id = ?`, [id]);
}
