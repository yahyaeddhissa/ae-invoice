import { Page, PageHeader } from "#/components/page";
import { useProfile } from "#/features/profile";
import { createFileRoute } from "@tanstack/react-router";
import { CircleGaugeIcon } from "lucide-react";

export const Route = createFileRoute("/app/")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: CircleGaugeIcon,
			title: "Tableau de bord",
		},
	},
});

function RouteComponent() {
	const greeting = useGreeting();
	const profile = useProfile();

	return (
		<Page>
			<PageHeader
				title={`${greeting}, ${profile.firstName}`}
				description="Bienvenue sur votre tableau de bord"
			/>
		</Page>
	);
}

function useGreeting() {
	const hour = new Date().getHours();
	if (hour < 12) return "Bonjour";
	if (hour < 18) return "Bon après-midi";
	return "Bonsoir";
}
