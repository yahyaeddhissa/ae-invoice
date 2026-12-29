import { Page, PageContent, PageHeader } from "#/components/page";
import { ClientForm } from "#/features/clients/components/client-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { UserPlusIcon } from "lucide-react";

export const Route = createFileRoute("/app/clients/new")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: UserPlusIcon,
			title: "Nouveau client",
		},
	},
});

function RouteComponent() {
	const navigate = useNavigate();

	return (
		<Page>
			<PageHeader
				title="Nouveau client"
				description="Renseignez les informations du client. Les champs marqués d'un * sont obligatoires."
			/>
			<PageContent>
				<ClientForm
					onSaved={() => void navigate({ to: "/app/clients/list" })}
				/>
			</PageContent>
		</Page>
	);
}
