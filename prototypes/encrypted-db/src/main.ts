import { DatabaseClient } from "./client";
import {
	contains,
	FOLDER,
	hash,
	readAllFiles,
	readFile,
	resetFolder,
	writeFile,
} from "./files";
import { changePassword, createVault, unlockVault, type Vault } from "./vault";

const PASSWORD = "Correct horse 7 été";
const CNIE = "ZZ987654";
const HEADER = "SQLite format 3";

const results = document.querySelector("#results")!;
const status = document.querySelector("#status")!;

function report(kind: "pass" | "fail" | "info", name: string, detail = "") {
	const item = document.createElement("li");
	item.className = kind;
	item.textContent = `${name} `;
	const small = document.createElement("small");
	small.textContent = detail;
	item.append(small);
	results.append(item);
}

function check(name: string, isPassing: boolean, detail = "") {
	report(isPassing ? "pass" : "fail", name, detail);
}

async function getError(promise: Promise<unknown>) {
	try {
		await promise;
	} catch (error) {
		return error instanceof Error ? error : new Error(String(error));
	}
}

async function measure(action: () => Promise<unknown>) {
	const start = performance.now();
	await action();
	return Math.round(performance.now() - start);
}

function insertUser(client: DatabaseClient, id: string, cnie = CNIE) {
	return client.execute(
		`INSERT INTO users (id, firstName, lastName, cnie, ice, if, tp, cnssNumber,
			rnaeNumber, registrationDate, activityCategory, activityLabel,
			email, phone, website, addressLine1, addressLine2, city)
		VALUES (?, 'Salma', 'El Amrani', ?, '001524400000046', '1', '2', '3',
			'4', '2024-03-15', 'SERVICES', 'Design',
			'salma@example.ma', '+212612345678', '', '12 rue Atlas', '', 'Rabat')`,
		[id, cnie],
	);
}

function insertClients(client: DatabaseClient, count: number, name: string) {
	return client.execute(
		`WITH RECURSIVE numbers(n) AS (
			SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < ${count}
		)
		INSERT INTO clients (id, code, type, displayName, isActive, legalName,
			ice, if, rc, rcCity, tp, cnssNumber, email, phone, mobile, website,
			addressLine1, addressLine2, city, state, postalCode)
		SELECT 'client-' || n, 'C' || n, 'COMPANY', ? || n, '1', ? || n,
			'001524400000046', '1', '2', 'Rabat', '3', '4', 'a@example.ma',
			'0612345678', '0612345678', '', '12 rue Atlas', '', 'Rabat', '',
			'10000'
		FROM numbers`,
		[name, name],
	);
}

async function count(client: DatabaseClient, table: string) {
	const [row] = await client.query<{ total: number }>(
		`SELECT count(*) AS total FROM ${table}`,
	);
	return row.total;
}

async function checkEncryption() {
	const { vault, dataKey, recoveryCode } = await createVault("a", PASSWORD);
	const path = `/${FOLDER}/a.sqlite3`;

	let client = new DatabaseClient();
	await client.open(path, dataKey);
	const [{ user_version: version }] = await client.query(
		"PRAGMA user_version",
	);
	check("The app's migrations run", Number(version) >= 3, `v${version}`);
	await insertUser(client, "user-a");
	await insertClients(client, 500, "Confidentiel");
	await client.close();
	await writeFile("a.vault.json", JSON.stringify(vault));

	const plain = new DatabaseClient();
	await plain.open(`/${FOLDER}/control.sqlite3`);
	await insertUser(plain, "user-a");
	await plain.close();
	const control = await readFile("control.sqlite3");
	check(
		"Control: an unencrypted file is readable",
		contains(control, HEADER) && contains(control, CNIE),
	);

	const encrypted = await readFile("a.sqlite3");
	check(
		"The encrypted file has no readable data",
		![HEADER, "CREATE TABLE", CNIE, "Salma", "Confidentiel"].some((text) =>
			contains(encrypted, text),
		),
		`${Math.round(encrypted.length / 1024)} KB`,
	);

	const stored: Vault = JSON.parse(
		new TextDecoder().decode(await readFile("a.vault.json")),
	);
	const key = await unlockVault(stored, "password", PASSWORD);
	client = new DatabaseClient();
	await client.open(path, key);
	const [user] = await client.query("SELECT * FROM users");
	check(
		"The right password opens it in a new worker",
		user.cnie === CNIE && (await count(client, "clients")) === 500,
	);
	await client.close();

	const wrongPassword = await getError(
		unlockVault(stored, "password", "wrong"),
	);
	check(
		"A wrong password is rejected",
		wrongPassword?.name === "WrongSecretError",
		wrongPassword?.message,
	);

	for (const [name, wrongKey] of [
		["a wrong key", crypto.getRandomValues(new Uint8Array(32))],
		["no key", undefined],
	] as const) {
		const other = new DatabaseClient();
		const error = await getError(other.open(path, wrongKey));
		check(
			`SQLite refuses the file with ${name}`,
			error !== undefined,
			error?.message,
		);
		other.kill();
	}

	const before = await hash(await readFile("a.sqlite3"));
	const changed = await changePassword(stored, key, "new password");
	const newKey = await unlockVault(changed, "password", "new password");
	check(
		"Changing the password keeps the data key and the file",
		String(newKey) === String(dataKey) &&
			(await hash(await readFile("a.sqlite3"))) === before,
	);
	check(
		"The old password stops working",
		(await getError(unlockVault(changed, "password", PASSWORD))) !==
			undefined,
	);
	const recovered = await unlockVault(
		changed,
		"recovery",
		recoveryCode.toLowerCase().replaceAll("-", " "),
	);
	check(
		"The recovery code still works after that",
		String(recovered) === String(dataKey),
		`e.g. ${recoveryCode}`,
	);

	const second = await createVault("b", PASSWORD);
	const other = new DatabaseClient();
	await other.open(`/${FOLDER}/b.sqlite3`, second.dataKey);
	check(
		"A second profile is separate, even with the same password",
		(await count(other, "users")) === 0 &&
			String(second.dataKey) !== String(dataKey),
	);
	await other.close();
	const mixed = new DatabaseClient();
	check(
		"One profile's key can't open the other's file",
		(await getError(mixed.open(path, second.dataKey))) !== undefined,
	);
	mixed.kill();

	return { path, dataKey };
}

async function checkCrash(path: string, key: Uint8Array) {
	const before = await hash(await readFile("a.sqlite3"));
	const client = new DatabaseClient();
	await client.open(path, key);
	// A tiny cache makes SQLite write to the file before the commit.
	await client.execute("PRAGMA cache_size = 5");
	await client.execute("BEGIN IMMEDIATE");
	await client.execute("UPDATE clients SET displayName = 'Modifié'");
	await insertClientsAgain(client);
	const files = await readAllFiles();
	const journal = files.find((file) =>
		file.path.endsWith("a.sqlite3-journal"),
	);
	const leaks = files.filter(
		(file) =>
			!file.path.includes("control") &&
			["Confidentiel", "Provisoire", CNIE].some((text) =>
				contains(file.bytes, text),
			),
	);
	check(
		"Nothing readable on disk during a transaction",
		journal !== undefined && journal.bytes.length > 0 && !leaks.length,
		`journal: ${Math.round((journal?.bytes.length ?? 0) / 1024)} KB` +
			(leaks.length ? `, leaks: ${leaks.map((f) => f.path)}` : ""),
	);
	client.kill();
	const isHalfWritten = (await hash(await readFile("a.sqlite3"))) !== before;

	const next = new DatabaseClient();
	await next.open(path, key);
	const [{ integrity_check: integrity }] = await next.query(
		"PRAGMA integrity_check",
	);
	const [{ changed }] = await next.query(
		"SELECT count(*) AS changed FROM clients WHERE displayName NOT LIKE 'Confidentiel%'",
	);
	check(
		"A crash mid-transaction is rolled back",
		isHalfWritten &&
			integrity === "ok" &&
			changed === 0 &&
			(await count(next, "clients")) === 500,
		`integrity: ${integrity}`,
	);
	await next.close();
}

function insertClientsAgain(client: DatabaseClient) {
	return client.execute(
		`INSERT INTO clients SELECT 'x' || id, code, type, 'Provisoire', isActive,
			legalName, ice, if, rc, rcCity, tp, cnssNumber, email, phone, mobile,
			website, addressLine1, addressLine2, city, state, postalCode,
			countryCode, createdAt, updatedAt FROM clients`,
	);
}

async function checkStartup(path: string, key: Uint8Array) {
	const errors: string[] = [];
	const rounds = 15;
	for (let round = 0; round < rounds; round++) {
		const tabs = Array.from({ length: 3 }, () => new DatabaseClient());
		const outcomes = await Promise.all(
			tabs.map((tab) => getError(tab.open(path, key))),
		);
		errors.push(...outcomes.flatMap((error) => error?.message ?? []));
		for (const tab of tabs) tab.kill();
	}
	check(
		"Three tabs can open at once after others were closed",
		!errors.length,
		errors[0] ?? `${rounds} rounds`,
	);
}

async function checkTabs(path: string, key: Uint8Array) {
	const tabs = [new DatabaseClient(), new DatabaseClient()];
	await Promise.all(tabs.map((tab) => tab.open(path, key)));
	const before = await count(tabs[0], "users");
	const writes = tabs.flatMap((tab, tabIndex) =>
		Array.from({ length: 20 }, (_, index) =>
			insertUser(tab, `tab-${tabIndex}-${index}`),
		),
	);
	const outcomes = await Promise.allSettled(writes);
	const failures = outcomes.filter(({ status }) => status === "rejected");
	const totals = [
		await count(tabs[0], "users"),
		await count(tabs[1], "users"),
	];
	check(
		"Two tabs can write at the same time",
		!failures.length && totals.every((total) => total === before + 40),
		failures.length
			? `${failures.length} of 40 writes failed: ${(failures[0] as PromiseRejectedResult).reason}`
			: "40 writes",
	);
	await Promise.all(tabs.map((tab) => tab.close()));
}

function createCurrentEngine() {
	return new DatabaseClient(
		new Worker(new URL("./current-engine.worker.ts", import.meta.url), {
			type: "module",
		}),
	);
}

async function checkConversion() {
	const source = createCurrentEngine();
	await source.open(`/${FOLDER}/current.sqlite3`);
	await insertUser(source, "existing");
	await insertClients(source, 200, "Ancien");
	await source.close();

	const original = await readFile("current.sqlite3");
	const originalHash = await hash(original);
	await writeFile("converted.sqlite3", original);
	const { dataKey } = await createVault("converted", PASSWORD);
	const path = `/${FOLDER}/converted.sqlite3`;
	const converter = new DatabaseClient();
	await converter.open(path, undefined, false);
	await converter.encrypt(dataKey);
	await converter.close();

	const converted = await readFile("converted.sqlite3");
	const client = new DatabaseClient();
	await client.open(path, dataKey);
	const [user] = await client.query("SELECT * FROM users");
	check(
		"A copy of a database from the current app can be encrypted",
		contains(original, "Ancien") &&
			!contains(converted, "Ancien") &&
			!contains(converted, HEADER) &&
			user.id === "existing" &&
			(await count(client, "clients")) === 200 &&
			(await hash(await readFile("current.sqlite3"))) === originalHash,
		"the original is left as is",
	);
	await client.close();
}

async function measureSpeed() {
	const unlock = await createVault("speed", PASSWORD);
	// Firefox caches the last derivation, so the same password would take 0 ms.
	const unlockTime = await measure(() =>
		getError(unlockVault(unlock.vault, "password", "wrong")),
	);
	report("info", "Checking a password", `${unlockTime} ms`);

	for (const [name, client, key] of [
		["Current engine", createCurrentEngine(), undefined],
		["New engine, unencrypted", new DatabaseClient(), undefined],
		["New engine, encrypted", new DatabaseClient(), unlock.dataKey],
	] as const) {
		const file = `speed-${name.replace(/\W+/g, "-")}.sqlite3`;
		const open = await measure(() =>
			client.open(`/${FOLDER}/${file}`, key),
		);
		const bulk = await measure(() =>
			insertClients(client, 10_000, "Client"),
		);
		const single = await measure(async () => {
			for (let index = 0; index < 50; index++) {
				await insertUser(client, `user-${index}`);
			}
		});
		const read = await measure(() =>
			client.query("SELECT * FROM clients ORDER BY displayName"),
		);
		const search = await measure(() =>
			client.query("SELECT id FROM clients WHERE legalName LIKE '%999%'"),
		);
		report(
			"info",
			name,
			`first open ${open} ms · insert 10,000 clients ${bulk} ms · 50 separate inserts ${single} ms · read 10,000 clients ${read} ms · search ${search} ms`,
		);
		await client.close();
	}
}

async function run() {
	results.replaceChildren();
	status.textContent = "Running…";
	try {
		await resetFolder();
		const { path, dataKey } = await checkEncryption();
		await checkCrash(path, dataKey);
		await checkStartup(path, dataKey);
		await checkTabs(path, dataKey);
		await checkConversion();
		await measureSpeed();
	} catch (error) {
		console.error(error);
		check("The run stopped early", false, String(error));
	}
	const failed = results.querySelectorAll(".fail").length;
	status.textContent = failed ? `${failed} failed` : "All checks passed";
}

document.querySelector("#run")!.addEventListener("click", run);
