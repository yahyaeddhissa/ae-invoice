import { TextField, useFormContext, useFormValidate } from "@ae-invoice/ui";

const MIN_LENGTH = 10;

export interface NewPasswordValues {
	password: string;
	passwordConfirmation: string;
}

/** Must be inside a `Form` with `NewPasswordValues`. */
export function NewPasswordFields() {
	const form = useFormContext();
	if (!form) throw new Error("NewPasswordFields must be inside a Form");

	useFormValidate(form, ({ values }) => {
		const { password, passwordConfirmation } = values;
		if (password.length < MIN_LENGTH) {
			form.setError(
				"password",
				`Choisissez un mot de passe d'au moins ${MIN_LENGTH} caractères.`,
			);
		}
		if (!passwordConfirmation) {
			form.setError(
				"passwordConfirmation",
				"Confirmez votre mot de passe.",
			);
		} else if (password !== passwordConfirmation) {
			form.setError(
				"passwordConfirmation",
				"Les mots de passe ne correspondent pas.",
			);
		}
	});

	return (
		<>
			<TextField
				name="password"
				label="Mot de passe"
				description={`Au moins ${MIN_LENGTH} caractères. Une phrase de plusieurs mots est facile à retenir.`}
				type="password"
				autoComplete="new-password"
				required
			/>
			<TextField
				name="passwordConfirmation"
				label="Confirmer le mot de passe"
				type="password"
				autoComplete="new-password"
				required
			/>
		</>
	);
}
