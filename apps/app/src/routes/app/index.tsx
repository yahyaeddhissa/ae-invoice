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
	return <div>Tableau de bord</div>;
}
