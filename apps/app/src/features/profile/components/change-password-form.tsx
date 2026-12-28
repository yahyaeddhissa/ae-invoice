import { database, isWrongSecretError } from "#/database/client";
import {
	NewPasswordFields,
	type NewPasswordValues,
} from "#/features/auth/components/new-password-fields";
import {
	Form,
	FormActions,
	SubmitButton,
	TextField,
	useFormStore,
	useFormSubmit,
	useFormValidate,
} from "@ae-invoice/ui";
import { useState } from "react";

type ChangePasswordValues = NewPasswordValues & { currentPassword: string };

export function ChangePasswordForm() {
	const [hasError, setHasError] = useState(false);
	const [isChanged, setIsChanged] = useState(false);
	const form = useFormStore<ChangePasswordValues>({
		defaultValues: {
			currentPassword: "",
			password: "",
			passwordConfirmation: "",
		},
	});

	useFormValidate(form, ({ values }) => {
		if (!values.currentPassword) {
			form.setError(
				"currentPassword",
				"Saisissez votre mot de passe actuel.",
			);
		}
	});

	useFormSubmit(form, async ({ values }) => {
		setHasError(false);
		setIsChanged(false);
		try {
			await database.updatePassword(
				values.currentPassword,
				values.password,
			);
		} catch (error) {
			if (isWrongSecretError(error)) {
				form.setError(
					"currentPassword",
					"Mot de passe actuel incorrect.",
				);
				return;
			}
			console.error("Error changing the password:", error);
			setHasError(true);
			return;
		}
		form.reset();
		setIsChanged(true);
	});

	return (
		<div className="flex flex-col gap-4">
			{isChanged && (
				<p role="status" className="text-sm text-emerald-700">
					Mot de passe modifié.
				</p>
			)}
			<Form
				store={form}
				resetOnSubmit={false}
				// Validating again would clear the error of a rejected password.
				validateOnBlur={false}
			>
				<TextField
					name={form.names.currentPassword}
					label="Mot de passe actuel"
					type="password"
					autoComplete="current-password"
					required
				/>
				<NewPasswordFields />
				{hasError && (
					<p role="alert" className="text-sm text-red-600">
						Le mot de passe n'a pas pu être modifié. Veuillez
						réessayer.
					</p>
				)}
				<FormActions className="justify-end">
					<SubmitButton>Modifier le mot de passe</SubmitButton>
				</FormActions>
			</Form>
		</div>
	);
}
