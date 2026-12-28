import type { EncryptedDatabase } from "./encrypted-database";
import { migrations } from "./migrations";

export async function migrate(db: EncryptedDatabase) {
	const [row] = await db.run("PRAGMA user_version");

	let currentVersion = Number(row.user_version);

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
