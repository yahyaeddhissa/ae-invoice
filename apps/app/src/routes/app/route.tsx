import { AppShell } from "#/components/app-shell";
import { isUnlocked, useIdleLock } from "#/features/auth";
import { getProfile } from "#/features/profile";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { ShieldUserIcon } from "lucide-react";

export const Route = createFileRoute("/app")({
	beforeLoad: ({ location }) => {
		if (!isUnlocked()) {
			throw redirect({ to: "/", search: { redirect: location.href } });
		}
	},
	loader: async () => ({ profile: await getProfile() }),
	// Only `router.invalidate()` reloads it.
	staleTime: Infinity,
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: ShieldUserIcon,
			title: "Espace auto-entrepreneur",
		},
	},
});

function RouteComponent() {
	useIdleLock();

	return (
		<AppShell>
			<Outlet />
		</AppShell>
	);
}
