import * as SQLite from "@journeyapps/wa-sqlite";
import createModule from "@journeyapps/wa-sqlite/dist/mc-wa-sqlite.mjs";
import { OPFSCoopSyncVFS } from "@journeyapps/wa-sqlite/src/examples/OPFSCoopSyncVFS.js";

import { migrations } from "../../../apps/app/src/database/migrations";

const VFS_NAME = "opfs";

let engine: Promise<SQLiteAPI> | undefined;

async function loadEngine() {
	const module = await createModule();
	const sqlite3 = SQLite.Factory(module);
	// Starting up deletes the temporary folders left by closed tabs. Without a
	// lock, tabs that open together can fail by deleting the same folder.
	const vfs = await navigator.locks.request("ae-invoice:vfs-startup", () =>
		OPFSCoopSyncVFS.create(VFS_NAME, module),
	);
	sqlite3.vfs_register(vfs, false);
	// Adds a "multipleciphers-opfs" layer that encrypts pages on their way to
	// OPFS, and makes it the default.
	const result = module.ccall(
		"sqlite3mc_vfs_create",
		"int",
		["string", "int"],
		[VFS_NAME, 1],
	);
	if (result !== SQLite.SQLITE_OK) {
		throw new Error(`Could not set up encryption (code ${result})`);
	}
	return sqlite3;
}

function toHex(bytes: Uint8Array) {
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
		"",
	);
}

export type Row = Record<string, unknown>;

export class EncryptedDatabase {
	private constructor(
		private readonly sqlite3: SQLiteAPI,
		private readonly db: number,
	) {}

	/** Without a key, the database is opened as a regular one. */
	static async open(path: string, key?: Uint8Array) {
		engine ??= loadEngine();
		const sqlite3 = await engine;
		const db = await sqlite3.open_v2(path);
		const database = new EncryptedDatabase(sqlite3, db);
		try {
			if (key) {
				await database.run("PRAGMA cipher = 'chacha20'");
				await database.run(`PRAGMA key = 'raw:${toHex(key)}'`);
			}
			// Sorting large results could otherwise write to unencrypted
			// temporary files.
			await database.run("PRAGMA temp_store = MEMORY");
			// The key is only checked on the first read.
			await database.run("SELECT count(*) FROM sqlite_master");
		} catch (error) {
			await database.close();
			throw error;
		}
		return database;
	}

	async run(sql: string, params: unknown[] = []) {
		const rows: Row[] = [];
		for await (const stmt of this.sqlite3.statements(this.db, sql)) {
			this.sqlite3.bind_collection(
				stmt,
				params as SQLiteCompatibleType[],
			);
			const columns = this.sqlite3.column_names(stmt);
			while ((await this.sqlite3.step(stmt)) === SQLite.SQLITE_ROW) {
				const values = this.sqlite3.row(stmt);
				rows.push(
					Object.fromEntries(
						columns.map((column, index) => [column, values[index]]),
					),
				);
			}
		}
		return rows;
	}

	/** Same logic as the app's migration runner, for this engine. */
	async migrate() {
		const [row] = await this.run("PRAGMA user_version");
		const currentVersion = Number(row.user_version);
		for (const [index, migration] of migrations.entries()) {
			const version = index + 1;
			if (version <= currentVersion) continue;
			await this.run("BEGIN IMMEDIATE");
			try {
				await this.run(migration);
				await this.run(`PRAGMA user_version = ${version}`);
				await this.run("COMMIT");
			} catch (error) {
				await this.run("ROLLBACK");
				throw error;
			}
		}
	}

	/** Encrypts a database that was opened without a key. */
	async encrypt(key: Uint8Array) {
		await this.run("PRAGMA cipher = 'chacha20'");
		await this.run(`PRAGMA rekey = 'raw:${toHex(key)}'`);
	}

	async close() {
		await this.sqlite3.close(this.db);
	}
}
