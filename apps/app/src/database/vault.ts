/**
 * A random data key encrypts the database. It's never stored as is: the vault
 * holds one copy locked with the password and one with the recovery code.
 */

/** OWASP's minimum for PBKDF2-HMAC-SHA256. */
const ITERATIONS = 600_000;

const RECOVERY_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

type Slot = "password" | "recovery";

interface LockedKey {
	salt: string;
	iterations: number;
	iv: string;
	ciphertext: string;
}

export interface Vault {
	version: 1;
	workspaceId: string;
	password: LockedKey;
	recovery: LockedKey;
}

export class WrongSecretError extends Error {
	override name = "WrongSecretError";
}

function toBase64(bytes: Uint8Array) {
	return btoa(String.fromCharCode(...bytes));
}

function fromBase64(text: string) {
	return Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
}

function randomBytes(length: number) {
	return crypto.getRandomValues(new Uint8Array(length));
}

async function deriveKey(
	secret: string,
	salt: Uint8Array<ArrayBuffer>,
	iterations: number,
) {
	const material = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(secret.normalize("NFKC")),
		"PBKDF2",
		false,
		["deriveKey"],
	);
	return crypto.subtle.deriveKey(
		{ name: "PBKDF2", hash: "SHA-256", salt, iterations },
		material,
		{ name: "AES-GCM", length: 256 },
		false,
		["encrypt", "decrypt"],
	);
}

/** Prevents a locked key from being moved to another workspace or slot. */
function getContext(workspaceId: string, slot: Slot) {
	return new TextEncoder().encode(`ae-invoice:v1:${workspaceId}:${slot}`);
}

async function lockKey(
	dataKey: Uint8Array<ArrayBuffer>,
	secret: string,
	workspaceId: string,
	slot: Slot,
): Promise<LockedKey> {
	const salt = randomBytes(16);
	const iv = randomBytes(12);
	const key = await deriveKey(secret, salt, ITERATIONS);
	const ciphertext = await crypto.subtle.encrypt(
		{
			name: "AES-GCM",
			iv,
			additionalData: getContext(workspaceId, slot),
		},
		key,
		dataKey,
	);
	return {
		salt: toBase64(salt),
		iterations: ITERATIONS,
		iv: toBase64(iv),
		ciphertext: toBase64(new Uint8Array(ciphertext)),
	};
}

function normalizeRecoveryCode(code: string) {
	return code
		.toUpperCase()
		.replace(/[^0-9A-Z]/g, "")
		.replace(/O/g, "0")
		.replace(/[IL]/g, "1");
}

/** 125 random bits, without the letters that look like digits. */
function createRecoveryCode() {
	const characters = Array.from(
		randomBytes(25),
		(byte) => RECOVERY_ALPHABET[byte % 32],
	).join("");
	return characters.match(/.{1,5}/g)!.join("-");
}

export async function createVault(workspaceId: string, password: string) {
	const dataKey = randomBytes(32);
	const recoveryCode = createRecoveryCode();
	const vault: Vault = {
		version: 1,
		workspaceId,
		password: await lockKey(dataKey, password, workspaceId, "password"),
		recovery: await lockKey(
			dataKey,
			normalizeRecoveryCode(recoveryCode),
			workspaceId,
			"recovery",
		),
	};
	return { vault, dataKey, recoveryCode };
}

export async function unlockVault(vault: Vault, slot: Slot, secret: string) {
	const locked = vault[slot];
	const key = await deriveKey(
		slot === "recovery" ? normalizeRecoveryCode(secret) : secret,
		fromBase64(locked.salt),
		locked.iterations,
	);
	try {
		const dataKey = await crypto.subtle.decrypt(
			{
				name: "AES-GCM",
				iv: fromBase64(locked.iv),
				additionalData: getContext(vault.workspaceId, slot),
			},
			key,
			fromBase64(locked.ciphertext),
		);
		return new Uint8Array(dataKey);
	} catch {
		throw new WrongSecretError(`Wrong ${slot}`);
	}
}

/** The database isn't touched, since the data key stays the same. */
export async function changePassword(
	vault: Vault,
	dataKey: Uint8Array<ArrayBuffer>,
	password: string,
): Promise<Vault> {
	return {
		...vault,
		password: await lockKey(
			dataKey,
			password,
			vault.workspaceId,
			"password",
		),
	};
}

function isLockedKey(value: unknown): value is LockedKey {
	if (typeof value !== "object" || value === null) return false;
	const { salt, iterations, iv, ciphertext } = value as Partial<
		Record<keyof LockedKey, unknown>
	>;
	return (
		[salt, iv, ciphertext].every(
			(text) =>
				typeof text === "string" && /^[A-Za-z\d+/]+={0,2}$/.test(text),
		) &&
		Number.isInteger(iterations) &&
		// Too many would freeze the worker.
		(iterations as number) > 0 &&
		(iterations as number) <= 10_000_000
	);
}

/** For vaults that come from outside the app. */
export function isVault(value: unknown): value is Vault {
	if (typeof value !== "object" || value === null) return false;
	const vault = value as Partial<Record<keyof Vault, unknown>>;
	return (
		vault.version === 1 &&
		typeof vault.workspaceId === "string" &&
		// It's used in file names.
		/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(vault.workspaceId) &&
		isLockedKey(vault.password) &&
		isLockedKey(vault.recovery)
	);
}
