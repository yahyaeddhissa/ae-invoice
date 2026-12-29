import { DataTable } from "#/components/data-table/data-table";
import {
	clientsSource,
	deleteClient,
	insertClient,
	type Client,
	type ClientInput,
} from "#/features/clients/data";
import { createFileRoute } from "@tanstack/react-router";
import { createColumnHelper } from "@tanstack/react-table";
import { ListIcon } from "lucide-react";
import { useState } from "react";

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

function readClientInput(formData: FormData): ClientInput {
	return {
		code: formData.get("code") as string,
		type: formData.get("type") as "COMPANY" | "INDIVIDUAL",
		isActive: formData.get("isActive") === "on",
		displayName: formData.get("displayName") as string,
		legalName: formData.get("legalName") as string,
		ice: formData.get("ice") as string,
		if: formData.get("if") as string,
		rc: formData.get("rc") as string,
		rcCity: formData.get("rcCity") as string,
		tp: formData.get("tp") as string,
		cnssNumber: formData.get("cnssNumber") as string,
		addressLine1: formData.get("addressLine1") as string,
		addressLine2: formData.get("addressLine2") as string,
		city: formData.get("city") as string,
		state: formData.get("state") as string,
		postalCode: formData.get("postalCode") as string,
		countryCode: formData.get("countryCode") as string,
		email: formData.get("email") as string,
		phone: formData.get("phone") as string,
		mobile: formData.get("mobile") as string,
		website: formData.get("website") as string,
	};
}

function RouteComponent() {
	const [createError, setCreateError] = useState<string>();

	return (
		<div className="flex flex-col gap-6">
			<DataTable
				source={clientsSource}
				columns={columns}
				getRowId={(client) => client.id}
				searchPlaceholder="Rechercher par nom, code ou ICE"
				emptyMessage="Aucun client"
			/>
			{createError && <p role="alert">{createError}</p>}
			<form
				onSubmit={(e) => {
					e.preventDefault();
					const form = e.currentTarget;
					setCreateError(undefined);
					insertClient(readClientInput(new FormData(form)))
						.then(() => form.reset())
						.catch((error: unknown) =>
							setCreateError(
								error instanceof Error
									? error.message
									: String(error),
							),
						);
				}}
			>
				<input type="text" name="code" placeholder="Code" />
				<select name="type">
					<option value="COMPANY">Company</option>
					<option value="INDIVIDUAL">Individual</option>
				</select>
				<label>
					Is Active
					<input type="checkbox" name="isActive" />
				</label>
				<input
					type="text"
					name="displayName"
					placeholder="Display Name"
				/>
				<input type="text" name="legalName" placeholder="Legal Name" />
				<input type="text" name="ice" placeholder="ICE" />
				<input type="text" name="if" placeholder="IF" />
				<input type="text" name="rc" placeholder="RC" />
				<input type="text" name="rcCity" placeholder="RC City" />
				<input type="text" name="tp" placeholder="TP" />
				<input
					type="text"
					name="cnssNumber"
					placeholder="CNSS Number"
				/>
				<input
					type="text"
					name="addressLine1"
					placeholder="Address Line 1"
				/>
				<input
					type="text"
					name="addressLine2"
					placeholder="Address Line 2"
				/>
				<input type="text" name="city" placeholder="City" />
				<input type="text" name="state" placeholder="State" />
				<input
					type="text"
					name="postalCode"
					placeholder="Postal Code"
				/>
				<input
					type="text"
					name="countryCode"
					placeholder="Country Code"
				/>
				<input type="text" name="email" placeholder="Email" />
				<input type="text" name="phone" placeholder="Phone" />
				<input type="text" name="mobile" placeholder="Mobile" />
				<input type="text" name="website" placeholder="Website" />
				<button type="submit">Create Client</button>
			</form>
		</div>
	);
}
