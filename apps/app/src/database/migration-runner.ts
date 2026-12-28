import type { EncryptedDatabase } from "./encrypted-database";
import { migrations } from "./migrations";

/** The database was last opened by a newer version of the app. */
export class NewerVersionError extends Error {
	override name = "NewerVersionError";
}

export async function migrate(db: EncryptedDatabase) {
	const [row] = await db.run("PRAGMA user_version");

	let currentVersion = Number(row.user_version);

	if (currentVersion > migrations.length) {
		throw new NewerVersionError(
			`Unknown database version: ${currentVersion}`,
		);
	}

	for (const [index, migration] of migrations.entries()) {
		const version = index + 1;
		if (version <= currentVersion) {
			continue;
		}

		await db.run("BEGIN IMMEDIATE");

		try {
			await db.run(migration);

			await db.run(`PRAGMA user_version = ${version}`);

			await db.run("COMMIT");

			currentVersion = version;
		} catch (error) {
			await db.run("ROLLBACK");
			throw error;
		}
	}
}
