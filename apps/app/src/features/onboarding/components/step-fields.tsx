import { useFormValidate, type FormStore } from "@ae-invoice/ui";

import {
	getFieldError,
	normalizeValues,
	type OnboardingValues,
} from "../utils/onboarding-form";
import { StepHeading } from "./step-heading";
import type { OnboardingStep } from "./steps";

interface StepFieldsProps {
	form: FormStore<OnboardingValues>;
	step: OnboardingStep;
}

/** Mount it with a different `key` for each step. */
export function StepFields({ form, step }: StepFieldsProps) {
	// Must stay in a parent that mounts together with the fields: it then runs
	// after their native validation and replaces the browser's messages, which
	// aren't always in French.
	useFormValidate(form, (state) => {
		const values = normalizeValues(state.values);
		for (const field of step.fields) {
			const error = getFieldError(field, values[field]);
			if (error) form.setError(field, error);
		}
	});

	return (
		<>
			<StepHeading title={step.title} description={step.description} />
			{step.render(form.names)}
		</>
	);
}
