import { NewPasswordFields, type NewPasswordValues } from "#/features/auth";
import {
	Button,
	Form,
	FormActions,
	SubmitButton,
	useFormStore,
	useFormSubmit,
} from "@ae-invoice/ui";
import { useState } from "react";

import { StepHeading } from "./step-heading";

interface StepPasswordProps {
	/** Creates the workspace. */
	onSubmit: (password: string) => Promise<void>;
	onBack: () => void;
}

export function StepPassword({ onSubmit, onBack }: StepPasswordProps) {
	const [hasSaveError, setHasSaveError] = useState(false);
	const form = useFormStore<NewPasswordValues>({
		defaultValues: { password: "", passwordConfirmation: "" },
	});

	useFormSubmit(form, async ({ values }) => {
		setHasSaveError(false);
		try {
			await onSubmit(values.password);
		} catch (error) {
			console.error("Error creating the workspace:", error);
			setHasSaveError(true);
		}
	});

	return (
		<Form store={form} resetOnSubmit={false}>
			<StepHeading
				title="Sécurité"
				description="Ce mot de passe chiffre vos données sur cet appareil. Il vous sera demandé à chaque ouverture de l'application."
			/>
			<NewPasswordFields />
			{hasSaveError && (
				<p role="alert" className="text-sm text-red-600">
					Votre espace n'a pas pu être créé. Veuillez réessayer.
				</p>
			)}
			<FormActions>
				<Button variant="outline" onClick={onBack}>
					Retour
				</Button>
				<SubmitButton>Créer mon espace</SubmitButton>
			</FormActions>
		</Form>
	);
}
