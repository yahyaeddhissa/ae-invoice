import { useUsersCollection } from "#/features/users";
import {
	Button,
	cn,
	Form,
	SubmitButton,
	useFormStore,
	useFormSubmit,
} from "@ae-invoice/ui";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import {
	createUser,
	defaultValues,
	type OnboardingValues,
} from "../utils/onboarding-form";
import { StepFields } from "./step-fields";
import { StepReview } from "./step-review";
import { onboardingSteps } from "./steps";

const stepTitles = [
	...onboardingSteps.map((step) => step.title),
	"Vérification",
];

interface OnboardingWizardProps {
	/** Called when going back from the first step. */
	onExit: () => void;
}

export function OnboardingWizard({ onExit }: OnboardingWizardProps) {
	const navigate = useNavigate();
	const usersCollection = useUsersCollection();
	const form = useFormStore<OnboardingValues>({ defaultValues });
	const [stepIndex, setStepIndex] = useState(0);
	const [hasSaveError, setHasSaveError] = useState(false);
	const step = onboardingSteps.at(stepIndex);

	const goToStep = (index: number) => {
		// Submitting a step marks every field as touched, including those of
		// the next steps, which would show their errors too early.
		form.setTouched({});
		setHasSaveError(false);
		setStepIndex(index);
	};

	useFormSubmit(form, async ({ values }) => {
		if (step) {
			goToStep(stepIndex + 1);
			return;
		}

		setHasSaveError(false);
		try {
			await usersCollection.insert(createUser(values)).when("settled");
		} catch (error) {
			console.error("Error creating user:", error);
			setHasSaveError(true);
			return;
		}
		await navigate({ to: "/app", replace: true });
	});

	return (
		<div className="flex flex-col gap-8">
			<ol
				aria-label="Étapes"
				className="grid grid-cols-4 gap-2 text-xs text-slate-500"
			>
				{stepTitles.map((title, index) => (
					<li
						key={title}
						aria-current={index === stepIndex ? "step" : undefined}
						className={cn(
							"truncate border-t-4 border-slate-200 pt-2",
							index <= stepIndex && "border-slate-900",
							index === stepIndex && "font-medium text-slate-900",
						)}
					>
						{title}
					</li>
				))}
			</ol>
			<Form store={form} resetOnSubmit={false}>
				{step ? (
					<StepFields key={stepIndex} form={form} step={step} />
				) : (
					<StepReview
						values={form.getState().values}
						onEdit={goToStep}
					/>
				)}
				{hasSaveError && (
					<p role="alert" className="text-sm text-red-600">
						Votre espace n'a pas pu être créé. Veuillez réessayer.
					</p>
				)}
				<div className="mt-4 flex justify-between gap-3">
					<Button
						variant="outline"
						onClick={() =>
							stepIndex === 0 ? onExit() : goToStep(stepIndex - 1)
						}
					>
						Retour
					</Button>
					<SubmitButton>
						{step ? "Continuer" : "Créer mon espace"}
					</SubmitButton>
				</div>
			</Form>
		</div>
	);
}
