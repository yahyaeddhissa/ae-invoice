import { Button } from "@ae-invoice/ui";
import { useRouter } from "@tanstack/react-router";
import { DownloadIcon } from "lucide-react";
import { useState } from "react";

import { downloadBackup } from "../utils/download-backup";
import { formatDate } from "../utils/format-date";

interface BackupSectionProps {
	lastBackupAt: string | undefined;
}

export function BackupSection({ lastBackupAt }: BackupSectionProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [hasError, setHasError] = useState(false);

	const handleDownload = async () => {
		setIsLoading(true);
		setHasError(false);
		try {
			await downloadBackup();
			await router.invalidate();
		} catch (error) {
			console.error("Error creating the backup:", error);
			setHasError(true);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<section className="flex max-w-2xl flex-col gap-4">
			<div className="flex flex-col gap-2">
				<h2 className="text-lg font-semibold text-slate-900">
					Sauvegarde
				</h2>
				<p className="text-sm text-slate-500">
					Vos données n'existent que sur cet appareil : effacer les
					données du navigateur les supprime. Téléchargez
					régulièrement une sauvegarde et conservez-la ailleurs, par
					exemple sur une clé USB, sur un disque dur externe ou sur un
					service de stockage en ligne (Google Drive, Dropbox, etc.).
				</p>
				<p className="text-sm text-slate-500">
					Le fichier est chiffré. Pour le restaurer, il faudra votre
					mot de passe actuel ou votre code de récupération.
				</p>
			</div>
			<p className="text-sm text-slate-900">
				Dernière sauvegarde :{" "}
				{lastBackupAt ? formatDate(lastBackupAt) : "aucune"}
			</p>
			{hasError && (
				<p role="alert" className="text-sm text-red-600">
					La sauvegarde n'a pas pu être créée. Veuillez réessayer.
				</p>
			)}
			<Button
				className="self-start"
				isLoading={isLoading}
				leftIcon={<DownloadIcon aria-hidden="true" />}
				onClick={handleDownload}
			>
				Télécharger une sauvegarde
			</Button>
		</section>
	);
}
