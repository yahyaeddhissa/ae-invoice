import { DataTable } from "#/components/data-table/data-table";
import { Page, PageContent, PageHeader } from "#/components/page";
import {
	clientsSource,
	deleteClient,
	type Client,
} from "#/features/clients/data";
import { Button } from "@ae-invoice/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createColumnHelper } from "@tanstack/react-table";
import { ListIcon, PlusIcon } from "lucide-react";

export const Route = createFileRoute("/app/clients/list")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: ListIcon,
			title: "Liste des clients",
		},
	},
});

const columnHelper = createColumnHelper<Client>();

const columns = [
	columnHelper.accessor("displayName", {
		header: "Nom",
		meta: { sortKey: "displayName" },
	}),
	columnHelper.accessor("code", {
		header: "Code",
		meta: { sortKey: "code" },
	}),
	columnHelper.accessor("type", {
		header: "Type",
		cell: (info) =>
			info.getValue() === "COMPANY" ? "Société" : "Particulier",
	}),
	columnHelper.accessor("ice", {
		header: "ICE",
		meta: { sortKey: "ice" },
	}),
	columnHelper.accessor("city", {
		header: "Ville",
		meta: { sortKey: "city" },
	}),
	columnHelper.accessor("isActive", {
		header: "Actif",
		cell: (info) => (info.getValue() ? "Oui" : "Non"),
	}),
	columnHelper.display({
		id: "actions",
		header: "",
		cell: ({ row }) => (
			<button
				type="button"
				onClick={() => void deleteClient(row.original.id)}
			>
				Supprimer
			</button>
		),
	}),
];

function RouteComponent() {
	return (
		<Page>
			<PageHeader
				title="Liste des clients"
				description="Consultez et gérez vos clients"
				actions={
					<Button asChild>
						<Link to="/app/clients/new">
							<PlusIcon />
							Nouveau client
						</Link>
					</Button>
				}
			/>
			<PageContent>
				<DataTable
					source={clientsSource}
					columns={columns}
					getRowId={(client) => client.id}
					searchPlaceholder="Rechercher par nom, code ou ICE"
					emptyMessage="Aucun client"
				/>
			</PageContent>
		</Page>
	);
}
