import {
	database,
	isBackupError,
	type BackupInfo,
	type BackupSecret,
} from "#/database/client";
import {
	AuthLayout,
	ResetPasswordForm,
	restoreBackup,
	UnlockForm,
} from "#/features/auth";
import { Button } from "@ae-invoice/ui";
import { Link } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { formatDate } from "../utils/format-date";

interface RestoreBackupProps {
	onRestore: () => void;
}

export function RestoreBackup({ onRestore }: RestoreBackupProps) {
	const [backup, setBackup] = useState<{ file: File; info: BackupInfo }>();
	const [isReplacing, setIsReplacing] = useState(false);
	const [isRecovering, setIsRecovering] = useState(false);

	if (!backup) {
		return (
			<BackupPicker
				onSelect={(file, info) => setBackup({ file, info })}
			/>
		);
	}

	const { file, info } = backup;
	const { workspace } = info;
	const date = formatDate(info.createdAt);

	const reset = () => {
		setBackup(undefined);
		setIsReplacing(false);
		setIsRecovering(false);
	};

	const restore = async (secret: BackupSecret) => {
		await restoreBackup(workspace.id, file, secret);
		onRestore();
	};

	if (info.isOnDevice && !isReplacing) {
		return (
			<AuthLayout
				title="Remplacer l'espace actuel ?"
				description={`L'espace de ${workspace.name} existe déjà sur cet appareil. Tout ce qui y a été ajouté ou modifié depuis le ${date} sera perdu.`}
			>
				<div className="flex flex-wrap justify-between gap-3">
					<Button variant="outline" onClick={reset}>
						Annuler
					</Button>
					<Button
						variant="destructive"
						onClick={() => setIsReplacing(true)}
					>
						Remplacer par la sauvegarde
					</Button>
				</div>
			</AuthLayout>
		);
	}

	if (isRecovering) {
		return (
			<AuthLayout
				title={workspace.name}
				description="Saisissez votre code de récupération, puis choisissez un nouveau mot de passe."
			>
				<ResetPasswordForm
					submitLabel="Restaurer"
					onSubmit={(recoveryCode, newPassword) =>
						restore({
							method: "recovery",
							recoveryCode,
							newPassword,
						})
					}
					onCancel={() => setIsRecovering(false)}
				/>
			</AuthLayout>
		);
	}

	return (
		<AuthLayout
			title={workspace.name}
			description={`Sauvegarde du ${date}. Saisissez le mot de passe que vous utilisiez à cette date.`}
		>
			<UnlockForm
				submitLabel="Restaurer"
				onSubmit={(password) =>
					restore({ method: "password", password })
				}
				onForgotPassword={() => setIsRecovering(true)}
			/>
			<Button variant="link" className="self-start px-0" onClick={reset}>
				Choisir un autre fichier
			</Button>
		</AuthLayout>
	);
}

interface BackupPickerProps {
	onSelect: (file: File, info: BackupInfo) => void;
}

function BackupPicker({ onSelect }: BackupPickerProps) {
	const [error, setError] = useState<string>();

	const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		setError(undefined);
		try {
			onSelect(file, await database.inspectBackup(file));
		} catch (error) {
			if (!isBackupError(error)) {
				console.error("Error reading the backup:", error);
			}
			setError(
				isBackupError(error)
					? error.message
					: "Ce fichier n'a pas pu être lu. Veuillez réessayer.",
			);
			// Otherwise, selecting the same file again wouldn't do anything.
			input.value = "";
		}
	};

	return (
		<AuthLayout
			title="Restaurer une sauvegarde"
			description="Choisissez un fichier .aeinvoice téléchargé depuis la page Configuration."
		>
			<div className="flex flex-col gap-1.5">
				<label
					htmlFor="backup-file"
					className="text-sm font-medium text-slate-900"
				>
					Fichier de sauvegarde
				</label>
				<input
					id="backup-file"
					type="file"
					aria-describedby={error && "backup-file-error"}
					aria-invalid={error !== undefined}
					onChange={handleChange}
					className="text-sm text-slate-900 file:mr-3 file:h-10 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-slate-200 file:bg-white file:px-4 file:text-sm file:font-medium hover:file:bg-slate-100"
				/>
				{error && (
					<p
						id="backup-file-error"
						role="alert"
						className="text-sm text-red-600"
					>
						{error}
					</p>
				)}
			</div>
			<Link
				to="/"
				className="self-start text-sm font-medium text-slate-900 underline-offset-4 hover:underline"
			>
				Retour
			</Link>
		</AuthLayout>
	);
}
