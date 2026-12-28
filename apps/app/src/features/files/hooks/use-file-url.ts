import { useEffect, useState } from "react";

import { readFile } from "../data/files";

/**
 * Temporary URL of a stored file, for `<img>` or a link.
 * @returns `undefined` without an ID, while loading, or if reading fails.
 */
export function useFileUrl(id: string | null | undefined) {
	const [file, setFile] = useState<{ id: string; url: string }>();

	useEffect(() => {
		if (!id) return;
		let isCancelled = false;
		let url: string | undefined;

		readFile(id)
			.then((content) => {
				if (isCancelled) return;
				url = URL.createObjectURL(content);
				setFile({ id, url });
			})
			.catch((error) => console.error("Error reading the file:", error));

		return () => {
			isCancelled = true;
			if (!url) return;
			URL.revokeObjectURL(url);
			setFile(undefined);
		};
	}, [id]);

	// Avoids showing the previous file while the next one loads.
	return file?.id === id ? file?.url : undefined;
}
