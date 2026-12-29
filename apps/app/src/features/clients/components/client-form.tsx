import { PageSection } from "#/components/page";
import { insertClient } from "#/features/clients/data";
import {
	clientTextFields,
	clientTypeOptions,
	defaultValues,
	getFieldError,
	normalizeValues,
	toClientInput,
	type ClientFormValues,
} from "#/features/clients/utils/client-form";
import {
	Button,
	Form,
	FormActions,
	RadioGroupField,
	SubmitButton,
	SwitchField,
	TextField,
	useFormStore,
	useFormSubmit,
	useFormValidate,
	useFormValue,
} from "@ae-invoice/ui";
import { Link } from "@tanstack/react-router";
import { ContactIcon, IdCardIcon, MapPinIcon, ReceiptIcon } from "lucide-react";
import { useState } from "react";

interface ClientFormProps {
	onSaved: () => void;
}

export function ClientForm({ onSaved }: ClientFormProps) {
	const [hasSaveError, setHasSaveError] = useState(false);
	const form = useFormStore<ClientFormValues>({ defaultValues });
	const isCompany = useFormValue(form, form.names.type) === "COMPANY";

	useFormValidate(form, ({ values }) => {
		const normalized = normalizeValues(values);
		for (const field of clientTextFields) {
			const error = getFieldError(field, normalized);
			// Fields the user hasn't left yet stay quiet while they type elsewhere.
			if (error && form.getFieldTouched(field)) {
				form.setError(field, error);
			}
		}
	});

	useFormSubmit(form, async ({ values }) => {
		setHasSaveError(false);
		try {
			await insertClient(toClientInput(values));
		} catch (error) {
			console.error("Error saving the client:", error);
			setHasSaveError(true);
			return;
		}
		onSaved();
	});

	return (
		<Form store={form} resetOnSubmit={false}>
			<PageSection
				icon={IdCardIcon}
				title="Identité"
				description="Le nom affiché sert dans la liste des clients, la raison sociale figure sur les factures."
				className="flex flex-col gap-4"
			>
				<RadioGroupField
					name={form.names.type}
					label="Type de client"
					options={clientTypeOptions}
					required
				/>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={form.names.displayName}
						label="Nom affiché"
						autoComplete="off"
						required
					/>
					<TextField
						name={form.names.code}
						label="Code client"
						placeholder="CLI-001"
						autoComplete="off"
						required
					/>
				</div>
				<TextField
					name={form.names.legalName}
					label={isCompany ? "Raison sociale" : "Nom complet"}
					autoComplete="off"
					required
				/>
				<SwitchField name={form.names.isActive} label="Client actif" />
			</PageSection>
			<PageSection
				icon={ReceiptIcon}
				title="Identifiants fiscaux"
				description="L'ICE est obligatoire pour une société. Les autres identifiants sont facultatifs."
				className="grid gap-4 sm:grid-cols-2"
			>
				<TextField
					name={form.names.ice}
					label="ICE"
					description="15 chiffres"
					inputMode="numeric"
					autoComplete="off"
					required={isCompany}
				/>
				<TextField
					name={form.names.if}
					label="Identifiant fiscal (IF)"
					inputMode="numeric"
					autoComplete="off"
				/>
				<TextField
					name={form.names.tp}
					label="Taxe professionnelle (TP)"
					inputMode="numeric"
					autoComplete="off"
				/>
				<TextField
					name={form.names.rc}
					label="Registre de commerce (RC)"
					autoComplete="off"
				/>
				<TextField
					name={form.names.rcCity}
					label="Ville du RC"
					autoComplete="off"
				/>
				<TextField
					name={form.names.cnssNumber}
					label="Numéro CNSS"
					inputMode="numeric"
					autoComplete="off"
				/>
			</PageSection>
			<PageSection
				icon={ContactIcon}
				title="Coordonnées"
				description="Pour l'envoi des factures et la prise de contact."
				className="grid gap-4 sm:grid-cols-2"
			>
				<TextField
					name={form.names.email}
					label="Email"
					type="email"
					autoComplete="email"
				/>
				<TextField
					name={form.names.website}
					label="Site web"
					inputMode="url"
					autoComplete="url"
				/>
				<TextField
					name={form.names.phone}
					label="Téléphone"
					type="tel"
					placeholder="05 22 00 00 00"
					autoComplete="tel"
				/>
				<TextField
					name={form.names.mobile}
					label="Mobile"
					type="tel"
					placeholder="06 12 34 56 78"
					autoComplete="tel"
				/>
			</PageSection>
			<PageSection
				icon={MapPinIcon}
				title="Adresse"
				className="flex flex-col gap-4"
			>
				<TextField
					name={form.names.addressLine1}
					label="Adresse"
					autoComplete="address-line1"
					required
				/>
				<TextField
					name={form.names.addressLine2}
					label="Complément d'adresse"
					autoComplete="address-line2"
				/>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={form.names.postalCode}
						label="Code postal"
						inputMode="numeric"
						autoComplete="postal-code"
					/>
					<TextField
						name={form.names.city}
						label="Ville"
						autoComplete="address-level2"
						required
					/>
				</div>
			</PageSection>
			{hasSaveError && (
				<p role="alert" className="text-sm text-red-600">
					Le client n'a pas pu être enregistré. Veuillez réessayer.
				</p>
			)}
			<FormActions className="justify-end">
				<Button variant="outline" asChild>
					<Link to="/app/clients/list">Annuler</Link>
				</Button>
				<SubmitButton>Créer le client</SubmitButton>
			</FormActions>
		</Form>
	);
}
