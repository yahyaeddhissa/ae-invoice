import { database, type BackupSecret } from "#/database/client";

const lockChannel = new BroadcastChannel("ae-invoice:lock");

let currentWorkspaceId: string | undefined;

/**
 * Asks the browser not to delete the data when space runs low. It can refuse,
 * and some browsers ask the user, so nothing should wait for it.
 */
async function requestPersistentStorage() {
	try {
		if (await navigator.storage.persisted()) return;
		await navigator.storage.persist();
	} catch (error) {
		console.error("Error requesting persistent storage:", error);
	}
}

function startSession(workspaceId: string) {
	currentWorkspaceId = workspaceId;
	void requestPersistentStorage();
}

export function isUnlocked() {
	return currentWorkspaceId !== undefined;
}

/**
 * Creates a workspace and unlocks it. Its database is open while `populate` runs,
 * and everything is deleted if that fails.
 * @returns The recovery code, which can't be shown again.
 */
export async function createWorkspace(
	name: string,
	password: string,
	populate: () => Promise<unknown>,
) {
	const workspaceId = crypto.randomUUID();
	try {
		const recoveryCode = await database.createWorkspace(
			{ id: workspaceId, name },
			password,
		);
		await populate();
		await database.saveWorkspace();
		startSession(workspaceId);
		return recoveryCode;
	} catch (error) {
		await database.discardWorkspace().catch(console.error);
		throw error;
	}
}

export async function unlock(workspaceId: string, password: string) {
	await database.unlock(workspaceId, password);
	startSession(workspaceId);
}

export async function resetPassword(
	workspaceId: string,
	recoveryCode: string,
	password: string,
) {
	await database.resetPassword(workspaceId, recoveryCode, password);
	startSession(workspaceId);
}

/** See `database.restoreBackup`. */
export async function restoreBackup(
	workspaceId: string,
	file: Blob,
	secret: BackupSecret,
) {
	// Other tabs would keep using the data that gets replaced.
	lockChannel.postMessage(workspaceId);
	await database.restoreBackup(file, secret);
	startSession(workspaceId);
}

async function lockThisTab() {
	document.body.hidden = true;
	// The browser could otherwise bring this page back with the back button.
	window.addEventListener("pageshow", (event) => {
		if (event.persisted) window.location.reload();
	});
	// Waits for pending writes, but a page must always be able to lock.
	await Promise.race([
		database.lock(),
		new Promise((resolve) => setTimeout(resolve, 3000)),
	]).catch(console.error);
	database.terminate();
	// A new page load also clears the key and all the data held in memory.
	window.location.replace("/");
}

/** Locks the current workspace in every tab where it's open. */
export async function lock() {
	lockChannel.postMessage(currentWorkspaceId);
	await lockThisTab();
}

lockChannel.onmessage = ({ data: workspaceId }: MessageEvent<string>) => {
	if (isUnlocked() && workspaceId === currentWorkspaceId) void lockThisTab();
};
