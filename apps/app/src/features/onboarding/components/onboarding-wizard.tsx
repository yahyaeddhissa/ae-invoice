import { createWorkspace, RecoveryCode } from "#/features/auth";
import { insertProfile } from "#/features/profile";
import {
	Button,
	cn,
	Form,
	FormActions,
	SubmitButton,
	useFormStore,
	useFormSubmit,
} from "@ae-invoice/ui";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import {
	defaultValues,
	getProfileDetails,
	type OnboardingValues,
} from "../utils/onboarding-form";
import { StepFields } from "./step-fields";
import { StepHeading } from "./step-heading";
import { StepPassword } from "./step-password";
import { StepReview } from "./step-review";
import { onboardingSteps } from "./steps";

const stepTitles = [
	...onboardingSteps.map((step) => step.title),
	"Vérification",
	"Sécurité",
];

const passwordStepIndex = stepTitles.length - 1;

interface OnboardingWizardProps {
	/** Called when going back from the first step. */
	onExit: () => void;
}

export function OnboardingWizard({ onExit }: OnboardingWizardProps) {
	const navigate = useNavigate();
	const form = useFormStore<OnboardingValues>({ defaultValues });
	const [stepIndex, setStepIndex] = useState(0);
	const [recoveryCode, setRecoveryCode] = useState<string>();
	const step = onboardingSteps.at(stepIndex);

	const goToStep = (index: number) => {
		// Submitting a step marks every field as touched, including those of
		// the next steps, which would show their errors too early.
		form.setTouched({});
		setStepIndex(index);
	};

	useFormSubmit(form, () => goToStep(stepIndex + 1));

	const handleCreate = async (password: string) => {
		const details = getProfileDetails(form.getState().values);
		const code = await createWorkspace(
			`${details.firstName} ${details.lastName}`,
			password,
			() => insertProfile(details),
		);
		setRecoveryCode(code);
	};

	if (recoveryCode) {
		return (
			<div className="flex flex-col gap-6">
				<StepHeading
					title="Conservez votre code de récupération"
					description="C'est le seul moyen de retrouver vos données si vous oubliez votre mot de passe. Il ne sera plus affiché."
				/>
				<RecoveryCode
					code={recoveryCode}
					onContinue={() => navigate({ to: "/app", replace: true })}
				/>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-8">
			<ol
				aria-label="Étapes"
				className="grid grid-cols-5 gap-2 text-xs text-slate-500"
			>
				{stepTitles.map((title, index) => (
					<li
						key={title}
						aria-current={index === stepIndex ? "step" : undefined}
						className={cn(
							"border-t-4 border-slate-200 pt-2",
							index <= stepIndex && "border-slate-900",
							index === stepIndex && "font-medium text-slate-900",
						)}
					>
						<span className="sr-only sm:not-sr-only">{title}</span>
					</li>
				))}
			</ol>
			{stepIndex === passwordStepIndex ? (
				<StepPassword
					onSubmit={handleCreate}
					onBack={() => goToStep(stepIndex - 1)}
				/>
			) : (
				<Form store={form} resetOnSubmit={false}>
					{step ? (
						<StepFields key={stepIndex} form={form} step={step} />
					) : (
						<StepReview
							values={form.getState().values}
							onEdit={goToStep}
						/>
					)}
					<FormActions>
						<Button
							variant="outline"
							onClick={() =>
								stepIndex === 0
									? onExit()
									: goToStep(stepIndex - 1)
							}
						>
							Retour
						</Button>
						<SubmitButton>Continuer</SubmitButton>
					</FormActions>
				</Form>
			)}
		</div>
	);
}
