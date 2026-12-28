import { isBackupError, isWrongSecretError } from "#/database/client";
import {
	Button,
	Form,
	FormActions,
	SubmitButton,
	TextField,
	useFormStore,
	useFormSubmit,
	useFormValidate,
} from "@ae-invoice/ui";

interface UnlockFormProps {
	/** Unlocks the workspace, or throws an error. */
	onSubmit: (password: string) => Promise<void>;
	submitLabel?: string;
	onForgotPassword: () => void;
}

export function UnlockForm({
	onSubmit,
	submitLabel = "Déverrouiller",
	onForgotPassword,
}: UnlockFormProps) {
	const form = useFormStore({ defaultValues: { password: "" } });

	useFormValidate(form, ({ values }) => {
		if (!values.password) {
			form.setError("password", "Saisissez votre mot de passe.");
		}
	});

	useFormSubmit(form, async ({ values }) => {
		try {
			await onSubmit(values.password);
		} catch (error) {
			if (!isWrongSecretError(error)) {
				console.error("Error unlocking the workspace:", error);
			}
			form.setError(
				"password",
				isWrongSecretError(error)
					? "Mot de passe incorrect."
					: isBackupError(error)
						? error.message
						: "Votre espace n'a pas pu être ouvert. Veuillez réessayer.",
			);
		}
	});

	return (
		<Form
			store={form}
			resetOnSubmit={false}
			// Validating again would clear the error of a rejected secret.
			validateOnBlur={false}
		>
			<TextField
				name={form.names.password}
				label="Mot de passe"
				type="password"
				autoComplete="current-password"
				autoFocus
				required
			/>
			<FormActions className="flex-wrap items-center">
				<Button
					variant="link"
					className="px-0"
					onClick={onForgotPassword}
				>
					Mot de passe oublié ?
				</Button>
				<SubmitButton>{submitLabel}</SubmitButton>
			</FormActions>
		</Form>
	);
}
