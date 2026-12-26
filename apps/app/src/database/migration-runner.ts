import type { Database } from "@sqlite.org/sqlite-wasm";
import { migrations } from "./migrations";

export async function migrate(db: Database) {
	const result = db.selectValue("PRAGMA user_version");

	let currentVersion = Number(result);

	for (const [index, migration] of migrations.entries()) {
		const version = index + 1;
		if (version <= currentVersion) {
			continue;
		}

		db.exec("BEGIN IMMEDIATE");

		try {
			db.exec(migration);

			db.exec(`PRAGMA user_version = ${version}`);

			db.exec("COMMIT");

			currentVersion = version;
		} catch (error) {
			db.exec("ROLLBACK");
			throw error;
		}
	}
}
