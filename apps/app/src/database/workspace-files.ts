import type { Workspace } from "./protocol";
import type { Vault } from "./vault";

/**
 * Each workspace has two files: its encrypted database, and this one, which is
 * readable without the password. Don't add anything sensitive to it.
 */
export interface WorkspaceFile {
	name: string;
	vault: Vault;
}

const WORKSPACES_FOLDER = "workspaces";

async function getFolder() {
	const root = await navigator.storage.getDirectory();
	return root.getDirectoryHandle(WORKSPACES_FOLDER, { create: true });
}

export function getDatabasePath(id: string) {
	return `/${WORKSPACES_FOLDER}/${id}.sqlite3`;
}

async function parse(handle: FileSystemFileHandle): Promise<WorkspaceFile> {
	return JSON.parse(await (await handle.getFile()).text());
}

export async function listWorkspaces() {
	const workspaces: Workspace[] = [];
	for await (const handle of (await getFolder()).values()) {
		if (handle.kind !== "file" || !handle.name.endsWith(".json")) continue;
		const { name, vault } = await parse(handle as FileSystemFileHandle);
		workspaces.push({ id: vault.workspaceId, name });
	}
	return workspaces.sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export async function readWorkspaceFile(id: string) {
	return parse(await (await getFolder()).getFileHandle(`${id}.json`));
}

export async function writeWorkspaceFile(file: WorkspaceFile) {
	const handle = await (
		await getFolder()
	).getFileHandle(`${file.vault.workspaceId}.json`, { create: true });
	// Replaces the content only once it's fully written: losing this file means
	// losing the data.
	const writable = await handle.createWritable();
	await writable.write(JSON.stringify(file));
	await writable.close();
}

export async function deleteWorkspaceFiles(id: string) {
	const folder = await getFolder();
	for (const suffix of [
		".json",
		".sqlite3",
		".sqlite3-journal",
		".sqlite3-wal",
	]) {
		await folder.removeEntry(id + suffix).catch((error: DOMException) => {
			if (error.name !== "NotFoundError") throw error;
		});
	}
}
