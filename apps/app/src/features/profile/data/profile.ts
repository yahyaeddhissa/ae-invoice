import { database } from "#/database/client";
import type { Statement } from "#/database/protocol";

export type ActivityCategory = "COMMERCIAL_INDUSTRIAL_ARTISANAL" | "SERVICES";

export interface ProfileDetails {
	firstName: string;
	lastName: string;
	cnie: string;

	rnaeNumber: string;
	/** `YYYY-MM-DD` */
	registrationDate: string;
	activityCategory: ActivityCategory;
	activityLabel: string;

	ice: string;
	if: string;
	tp: string;
	cnssNumber: string;

	email: string;
	phone: string;
	/** Empty when there is none. */
	website: string;

	addressLine1: string;
	/** Empty when there is none. */
	addressLine2: string;
	city: string;
}

/** The auto-entrepreneur who owns the unlocked workspace. */
export interface Profile extends ProfileDetails {
	/** Stored in `files`, or `null` when there is no logo. */
	logoId: string | null;
	createdAt: string;
	updatedAt: string;
}

const columns = [
	"firstName",
	"lastName",
	"cnie",
	"rnaeNumber",
	"registrationDate",
	"activityCategory",
	"activityLabel",
	"ice",
	"if",
	"tp",
	"cnssNumber",
	"email",
	"phone",
	"website",
	"addressLine1",
	"addressLine2",
	"city",
] as const satisfies readonly (keyof ProfileDetails)[];

function getValues(details: ProfileDetails) {
	return columns.map((column) => details[column]);
}

/** Inside `/app`, prefer `useProfile`. */
export async function getProfile() {
	const [profile] = await database.query<Profile>(
		`SELECT ${columns.join(", ")}, logoId, createdAt, updatedAt FROM profile`,
	);
	if (!profile) throw new Error("The workspace has no profile");
	return profile;
}

/** Fails if the workspace already has a profile. */
export function insertProfile(details: ProfileDetails) {
	return database.execute(
		`INSERT INTO profile (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
		getValues(details),
	);
}

/** Call `router.invalidate()` afterwards to refresh `useProfile`. */
export function updateProfile(details: ProfileDetails) {
	return database.execute(
		`UPDATE profile SET ${columns.map((column) => `${column} = ?`).join(", ")}, updatedAt = CURRENT_TIMESTAMP`,
		getValues(details),
	);
}

/** Also renames the workspace, which is the name the login screen lists. */
export async function saveProfile(details: ProfileDetails) {
	await updateProfile(details);
	await database.renameWorkspace(`${details.firstName} ${details.lastName}`);
}

/**
 * Replaces the logo, and deletes the previous one. Doesn't change `updatedAt`,
 * so that the form keeps what the user is typing.
 */
export async function setProfileLogo(logoId: string | null) {
	const { logoId: previousLogoId } = await getProfile();
	// The profile has to stop referencing the old file before it can be deleted.
	const statements: Statement[] = [
		{ sql: "UPDATE profile SET logoId = ?", params: [logoId] },
	];
	if (previousLogoId && previousLogoId !== logoId) {
		statements.push({
			sql: "DELETE FROM files WHERE id = ?",
			params: [previousLogoId],
		});
	}
	await database.transaction(statements);
}
