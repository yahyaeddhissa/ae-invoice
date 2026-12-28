import { CenteredCard } from "#/components/centered-card";
import { isUnlocked } from "#/features/auth";
import { RestoreBackup } from "#/features/backup";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { ArchiveRestoreIcon } from "lucide-react";

export const Route = createFileRoute("/restore")({
	beforeLoad: () => {
		if (isUnlocked()) throw redirect({ to: "/app" });
	},
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: ArchiveRestoreIcon,
			title: "Restaurer une sauvegarde",
		},
	},
});

function RouteComponent() {
	const navigate = Route.useNavigate();

	return (
		<CenteredCard className="max-w-md">
			<RestoreBackup
				onRestore={() => navigate({ to: "/app", replace: true })}
			/>
		</CenteredCard>
	);
}
