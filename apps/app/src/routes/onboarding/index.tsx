import { Onboarding } from "#/features/onboarding";
import { createFileRoute } from "@tanstack/react-router";
import { UserPlusIcon } from "lucide-react";

export const Route = createFileRoute("/onboarding/")({
	component: Onboarding,
	staticData: {
		pageMeta: {
			icon: UserPlusIcon,
			title: "Créer votre espace",
		},
	},
});
