import { deleteFile, FileError, saveFile, useFileUrl } from "#/features/files";
import { Button } from "@ae-invoice/ui";
import { Trash2Icon } from "lucide-react";
import { useState, type ChangeEvent } from "react";

import { setProfileLogo } from "../data/profile";

interface ProfileLogoProps {
	logoId: string | null;
	onChange: () => void;
}

export function ProfileLogo({ logoId, onChange }: ProfileLogoProps) {
	const url = useFileUrl(logoId);
	const [isBusy, setIsBusy] = useState(false);
	const [error, setError] = useState<string>();

	const update = async (action: () => Promise<void>) => {
		setIsBusy(true);
		setError(undefined);
		try {
			await action();
			onChange();
		} catch (error) {
			if (!(error instanceof FileError)) {
				console.error("Error updating the logo:", error);
			}
			setError(
				error instanceof FileError
					? error.message
					: "Le logo n'a pas pu être enregistré. Veuillez réessayer.",
			);
		} finally {
			setIsBusy(false);
		}
	};

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		// Otherwise, choosing the same file again wouldn't trigger a change.
		input.value = "";
		if (!file) return;

		void update(async () => {
			const newLogoId = await saveFile(file, "picture");
			try {
				await setProfileLogo(newLogoId);
			} catch (error) {
				await deleteFile(newLogoId).catch(console.error);
				throw error;
			}
		});
	};

	return (
		<div className="flex flex-wrap items-center gap-6">
			<div className="flex size-28 flex-none items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
				{url ? (
					<img
						src={url}
						alt="Logo de l'entreprise"
						className="size-full object-contain"
					/>
				) : (
					<span className="px-2 text-center text-xs text-slate-500">
						{logoId ? "Chargement…" : "Aucun logo"}
					</span>
				)}
			</div>
			<div className="flex flex-col gap-3">
				<div className="flex flex-col gap-1.5">
					<label
						htmlFor="profile-logo"
						className="text-sm font-medium text-slate-900"
					>
						Image du logo
					</label>
					<input
						id="profile-logo"
						type="file"
						accept="image/jpeg,image/png,image/webp"
						disabled={isBusy}
						onChange={handleChange}
						className="text-sm text-slate-900 file:mr-3 file:h-10 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-slate-200 file:bg-white file:px-4 file:text-sm file:font-medium hover:file:bg-slate-100"
					/>
				</div>
				{logoId && (
					<Button
						variant="outline"
						size="sm"
						className="self-start"
						disabled={isBusy}
						leftIcon={<Trash2Icon aria-hidden="true" />}
						onClick={() => void update(() => setProfileLogo(null))}
					>
						Supprimer le logo
					</Button>
				)}
				{error && (
					<p role="alert" className="text-sm text-red-600">
						{error}
					</p>
				)}
			</div>
		</div>
	);
}
