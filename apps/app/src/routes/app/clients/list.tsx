import { useClientsCollection, type Client } from "#/features/clients/data";
import { useLiveQuery } from "@tanstack/react-db";
import { createFileRoute } from "@tanstack/react-router";
import { ListIcon } from "lucide-react";

export const Route = createFileRoute("/app/clients/list")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: ListIcon,
			title: "Liste des clients",
		},
	},
});

function RouteComponent() {
	const clientsCollection = useClientsCollection();

	const { data: clients } = useLiveQuery({
		query: (q) => q.from({ client: clientsCollection }),
	});

	const createClient = (input: Client) => {
		clientsCollection.insert(input);
		console.log("Creating client:", input);
	};

	const deleteClient = (id: string) => {
		clientsCollection.delete(id);
		console.log("Deleting client with ID:", id);
	};

	return (
		<div>
			<div>Count: {clients?.length ?? 0}</div>
			<div>
				Clients:
				<ul>
					{clients?.map((client) => (
						<li key={client.id}>
							{client.displayName}{" "}
							<button onClick={() => deleteClient(client.id)}>
								x
							</button>
						</li>
					))}
				</ul>
			</div>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					const formData = new FormData(e.currentTarget);
					const input: Client = {
						id: formData.get("id") as string,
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
					createClient(input);
				}}
			>
				<input type="text" name="id" placeholder="ID" />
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
