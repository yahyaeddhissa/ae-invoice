import { database } from "#/database/client";
import { deburr, kebabCase } from "es-toolkit";

function getFileName(name: string, createdAt: string) {
	// This locale formats dates as YYYY-MM-DD.
	const date = new Date(createdAt).toLocaleDateString("sv-SE");
	return ["ae-invoice", kebabCase(deburr(name)), date]
		.filter(Boolean)
		.join("-")
		.concat(".aeinvoice");
}

export async function downloadBackup() {
	const { content, name, createdAt } = await database.createBackup();
	const url = URL.createObjectURL(content);
	const link = document.createElement("a");
	link.href = url;
	link.download = getFileName(name, createdAt);
	link.click();
	// The browser may still be reading it.
	setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
