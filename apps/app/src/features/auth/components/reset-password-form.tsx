import { isWrongSecretError, type Workspace } from "#/database/client";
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

import { resetPassword } from "../utils/session";
import {
	NewPasswordFields,
	type NewPasswordValues,
} from "./new-password-fields";

interface ResetPasswordFormProps {
	workspace: Workspace;
	onUnlock: () => void;
	onCancel: () => void;
}

export function ResetPasswordForm({
	workspace,
	onUnlock,
	onCancel,
}: ResetPasswordFormProps) {
	const form = useFormStore<NewPasswordValues & { recoveryCode: string }>({
		defaultValues: {
			recoveryCode: "",
			password: "",
			passwordConfirmation: "",
		},
	});

	useFormValidate(form, ({ values }) => {
		if (!values.recoveryCode.trim()) {
			form.setError("recoveryCode", "Saisissez votre code.");
		}
	});

	useFormSubmit(form, async ({ values }) => {
		try {
			await resetPassword(
				workspace.id,
				values.recoveryCode,
				values.password,
			);
		} catch (error) {
			if (!isWrongSecretError(error)) {
				console.error("Error resetting the password:", error);
			}
			form.setError(
				"recoveryCode",
				isWrongSecretError(error)
					? "Code de récupération incorrect."
					: "Le mot de passe n'a pas pu être changé. Veuillez réessayer.",
			);
			return;
		}
		onUnlock();
	});

	return (
		<Form
			store={form}
			resetOnSubmit={false}
			// Validating again would clear the error of a rejected secret.
			validateOnBlur={false}
		>
			<TextField
				name={form.names.recoveryCode}
				label="Code de récupération"
				placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
				autoComplete="off"
				spellCheck={false}
				autoFocus
				required
			/>
			<NewPasswordFields />
			<FormActions>
				<Button variant="outline" onClick={onCancel}>
					Retour
				</Button>
				<SubmitButton>Changer le mot de passe</SubmitButton>
			</FormActions>
		</Form>
	);
}
