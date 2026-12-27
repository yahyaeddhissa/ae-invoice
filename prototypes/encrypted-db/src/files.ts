export const FOLDER = "prototype";

function getRoot() {
	return navigator.storage.getDirectory();
}

export async function resetFolder() {
	const root = await getRoot();
	await root.removeEntry(FOLDER, { recursive: true }).catch(() => {});
	await root.getDirectoryHandle(FOLDER, { create: true });
}

export async function readFile(name: string) {
	const folder = await (await getRoot()).getDirectoryHandle(FOLDER);
	const file = await (await folder.getFileHandle(name)).getFile();
	return new Uint8Array(await file.arrayBuffer());
}

export async function writeFile(name: string, content: BlobPart) {
	const folder = await (await getRoot()).getDirectoryHandle(FOLDER);
	const handle = await folder.getFileHandle(name, { create: true });
	const writable = await handle.createWritable();
	await writable.write(content);
	await writable.close();
}

/** Every file of this origin, including the engine's temporary ones. */
export async function readAllFiles() {
	const files: { path: string; bytes: Uint8Array }[] = [];
	const visit = async (folder: FileSystemDirectoryHandle, prefix: string) => {
		for await (const [name, handle] of folder.entries()) {
			if (handle.kind === "directory") {
				await visit(
					handle as FileSystemDirectoryHandle,
					`${prefix}${name}/`,
				);
			} else {
				const file = await (handle as FileSystemFileHandle).getFile();
				files.push({
					path: prefix + name,
					bytes: new Uint8Array(await file.arrayBuffer()),
				});
			}
		}
	};
	await visit(await getRoot(), "");
	return files;
}

/** Whether the text appears as is in the file. */
export function contains(bytes: Uint8Array, text: string) {
	return new TextDecoder("latin1").decode(bytes).includes(text);
}

export async function hash(bytes: Uint8Array<ArrayBuffer>) {
	const digest = await crypto.subtle.digest("SHA-256", bytes);
	return Array.from(new Uint8Array(digest)).join();
}
