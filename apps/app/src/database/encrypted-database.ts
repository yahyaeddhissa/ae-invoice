import * as SQLite from "@journeyapps/wa-sqlite";
import createModule from "@journeyapps/wa-sqlite/dist/mc-wa-sqlite.mjs";
import { OPFSCoopSyncVFS } from "@journeyapps/wa-sqlite/src/examples/OPFSCoopSyncVFS.js";

import type { Statement } from "./protocol";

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
	// Adds a layer that encrypts pages on their way to OPFS, and makes it the
	// default.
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

interface OpenOptions {
	path: string;
	key: Uint8Array;
	/** Without it, opening a missing file fails. */
	create?: boolean;
}

export class EncryptedDatabase {
	/** Includes rows that a failed request changed, until the next `takeChangedTables`. */
	private readonly changedTables = new Set<string>();

	private constructor(
		private readonly sqlite3: SQLiteAPI,
		private readonly db: number,
	) {}

	static async open({ path, key, create = false }: OpenOptions) {
		engine ??= loadEngine();
		const sqlite3 = await engine;
		const db = await sqlite3.open_v2(
			path,
			SQLite.SQLITE_OPEN_READWRITE |
				(create ? SQLite.SQLITE_OPEN_CREATE : 0),
		);
		const database = new EncryptedDatabase(sqlite3, db);
		sqlite3.update_hook(db, (_type, _name, table) => {
			if (table) database.changedTables.add(table);
		});
		try {
			await database.run("PRAGMA cipher = 'chacha20'");
			await database.run(`PRAGMA key = 'raw:${toHex(key)}'`);
			// Sorting large results could otherwise write to unencrypted
			// temporary files.
			await database.run("PRAGMA temp_store = MEMORY");
			// SQLite ignores foreign keys by default.
			await database.run("PRAGMA foreign_keys = ON");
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

	async runTransaction(statements: Statement[]) {
		await this.run("BEGIN IMMEDIATE");
		try {
			for (const { sql, params } of statements) {
				await this.run(sql, params);
			}
			await this.run("COMMIT");
		} catch (error) {
			// Fails when SQLite already rolled back, e.g. if the disk is full.
			await this.run("ROLLBACK").catch(() => {});
			throw error;
		}
	}

	/** Returns the tables written since the last call, and forgets them. */
	takeChangedTables() {
		const tables = [...this.changedTables];
		this.changedTables.clear();
		return tables;
	}

	/** Reads the whole database, so it's slow when there are many files. */
	async isIntact() {
		try {
			const rows = await this.run("PRAGMA quick_check(1)");
			if (rows.length === 1 && rows[0].quick_check === "ok") return true;
			console.error("The database is damaged:", rows);
		} catch (error) {
			console.error("The database is damaged:", error);
		}
		return false;
	}

	async close() {
		await this.sqlite3.close(this.db);
	}
}
