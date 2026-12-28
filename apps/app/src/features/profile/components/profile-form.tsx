import { onboardingSteps } from "#/features/onboarding/components/steps";
import {
	defaultValues,
	getFieldError,
	getProfileDetails,
	normalizeValues,
	type OnboardingField,
	type OnboardingValues,
} from "#/features/onboarding/utils/onboarding-form";
import {
	Form,
	FormActions,
	SubmitButton,
	useFormStore,
	useFormSubmit,
	useFormValidate,
} from "@ae-invoice/ui";
import { useState } from "react";

import { saveProfile, type Profile } from "../data/profile";

const fields = Object.keys(defaultValues) as OnboardingField[];

function toFormValues(profile: Profile): OnboardingValues {
	const values = { ...defaultValues };
	for (const field of fields) {
		values[field] = profile[field];
	}
	return values;
}

interface ProfileFormProps {
	profile: Profile;
	onSaved: () => void;
}

/** The onboarding fields and rules, on a single page. */
export function ProfileForm({ profile, onSaved }: ProfileFormProps) {
	const [hasSaveError, setHasSaveError] = useState(false);
	const form = useFormStore<OnboardingValues>({
		defaultValues: toFormValues(profile),
	});

	useFormValidate(form, ({ values }) => {
		const normalized = normalizeValues(values);
		for (const field of fields) {
			const error = getFieldError(field, normalized[field]);
			// Fields the user hasn't left yet stay quiet while they type elsewhere.
			if (error && form.getFieldTouched(field)) {
				form.setError(field, error);
			}
		}
	});

	useFormSubmit(form, async ({ values }) => {
		setHasSaveError(false);
		try {
			await saveProfile(getProfileDetails(values));
			// Shows the stored form of each value, such as phone numbers.
			form.setValues(normalizeValues(values));
		} catch (error) {
			console.error("Error saving the profile:", error);
			setHasSaveError(true);
			return;
		}
		onSaved();
	});

	// Keeps the values after a failure: the form still counts it as submitted.
	return (
		<Form store={form} resetOnSubmit={false}>
			{onboardingSteps.map((step) => (
				<section key={step.title} className="flex flex-col gap-4">
					<h2 className="text-lg font-semibold text-slate-900">
						{step.title}
					</h2>
					{step.render(form.names)}
				</section>
			))}
			{hasSaveError && (
				<p role="alert" className="text-sm text-red-600">
					Le profil n'a pas pu être enregistré. Veuillez réessayer.
				</p>
			)}
			<FormActions className="justify-end">
				<SubmitButton>Enregistrer</SubmitButton>
			</FormActions>
		</Form>
	);
}
