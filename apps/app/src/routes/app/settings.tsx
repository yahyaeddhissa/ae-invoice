import { database } from "#/database/client";
import { BackupSection } from "#/features/backup";
import { createFileRoute } from "@tanstack/react-router";
import { SettingsIcon } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
	loader: async () => ({
		lastBackupAt: await database.getLastBackupDate(),
	}),
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: SettingsIcon,
			title: "Configuration",
		},
	},
});

function RouteComponent() {
	const { lastBackupAt } = Route.useLoaderData();

	return (
		<div className="p-6">
			<BackupSection lastBackupAt={lastBackupAt} />
		</div>
	);
}
