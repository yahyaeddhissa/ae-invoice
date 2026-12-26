import { AppShell } from "#/components/app-shell";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ShieldUserIcon } from "lucide-react";

export const Route = createFileRoute("/app")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: ShieldUserIcon,
			title: "Espace auto-entrepreneur",
		},
	},
});

function RouteComponent() {
	return (
		<AppShell>
			<Outlet />
		</AppShell>
	);
}
