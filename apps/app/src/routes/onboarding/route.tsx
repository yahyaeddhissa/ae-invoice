import { CenteredCard } from "#/components/centered-card";
import { isUnlocked } from "#/features/auth";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { UserPlusIcon } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
	beforeLoad: () => {
		if (isUnlocked()) throw redirect({ to: "/app" });
	},
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: UserPlusIcon,
			title: "Créer votre espace",
		},
	},
});

function RouteComponent() {
	return (
		<CenteredCard className="max-w-2xl">
			<Outlet />
		</CenteredCard>
	);
}
