import { database } from "#/database/client";

import { prepareFile, type ImageSize } from "../utils/prepare-file";

/**
 * Stores a file in the encrypted database. Images are resized, so what's stored
 * isn't the original.
 * @returns The file ID, to reference it from other tables.
 * @throws {FileError} If the file isn't accepted.
 */
export async function saveFile(file: File, imageSize: ImageSize) {
	const content = await prepareFile(file, imageSize);
	const id = crypto.randomUUID();
	await database.transaction([
		{
			sql: "INSERT INTO files (id, name, type, size) VALUES (?, ?, ?, ?)",
			params: [id, file.name, content.type, content.size],
		},
		{
			sql: "INSERT INTO file_contents (fileId, data) VALUES (?, ?)",
			params: [id, new Uint8Array(await content.arrayBuffer())],
		},
	]);
	return id;
}

export async function readFile(id: string) {
	const [file] = await database.query<{
		type: string;
		data: Uint8Array<ArrayBuffer>;
	}>(
		"SELECT type, data FROM files JOIN file_contents ON fileId = id WHERE id = ?",
		[id],
	);
	if (!file) throw new Error(`File not found: ${id}`);
	return new Blob([file.data], { type: file.type });
}

/** Fails if a foreign key still references the file. */
export function deleteFile(id: string) {
	return database.execute("DELETE FROM files WHERE id = ?", [id]);
}
