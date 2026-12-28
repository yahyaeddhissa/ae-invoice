const MAX_SIZE = 10 * 1024 * 1024;

/** Maximum width and height in pixels. */
const imageSizes = {
	/** Logos and profile pictures. */
	picture: 1024,
	/** Receipts and scans, which have to stay readable. */
	document: 2400,
};

export type ImageSize = keyof typeof imageSizes;

/** The message can be shown to the user. */
export class FileError extends Error {
	override name = "FileError";
}

/**
 * Reads the type from the content, since the browser only guesses it from the
 * file name. SVG and HTML files must stay out: they can run code inside the app
 * when they are opened.
 */
async function detectType(file: Blob) {
	const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	const text = String.fromCharCode(...bytes);
	if (text.startsWith("\xFF\xD8\xFF")) return "image/jpeg";
	if (text.startsWith("\x89PNG\r\n\x1A\n")) return "image/png";
	if (text.startsWith("RIFF") && text.endsWith("WEBP")) return "image/webp";
	if (text.startsWith("%PDF-")) return "application/pdf";
	throw new FileError("Choisissez une image JPEG, PNG ou WebP, ou un PDF.");
}

/** Also removes hidden data, such as the location where a photo was taken. */
async function redrawImage(file: Blob, type: string, maxSide: number) {
	let image: ImageBitmap;
	try {
		image = await createImageBitmap(file);
	} catch {
		throw new FileError("Cette image est illisible.");
	}
	try {
		const scale = Math.min(
			1,
			maxSide / Math.max(image.width, image.height),
		);
		const width = Math.max(1, Math.round(image.width * scale));
		const height = Math.max(1, Math.round(image.height * scale));
		const canvas = new OffscreenCanvas(width, height);
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Could not create a canvas");
		context.imageSmoothingQuality = "high";
		context.drawImage(image, 0, 0, width, height);
		// Browsers that can't write WebP return a PNG instead.
		return await canvas.convertToBlob({ type, quality: 0.85 });
	} finally {
		image.close();
	}
}

/** Checks the file and returns the content to store. */
export async function prepareFile(file: Blob, imageSize: ImageSize) {
	const type = await detectType(file);
	const content =
		type === "application/pdf"
			? new Blob([file], { type })
			: await redrawImage(file, type, imageSizes[imageSize]);
	if (content.size > MAX_SIZE) {
		throw new FileError("Ce fichier est trop volumineux (10 Mo maximum).");
	}
	return content;
}
