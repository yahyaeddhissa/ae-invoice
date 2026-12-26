import { Button } from "@ae-invoice/ui";

import {
	fieldLabels,
	formatValue,
	normalizeValues,
	type OnboardingValues,
} from "../utils/onboarding-form";
import { StepHeading } from "./step-heading";
import { onboardingSteps } from "./steps";

interface StepReviewProps {
	values: OnboardingValues;
	onEdit: (stepIndex: number) => void;
}

export function StepReview({ values, onEdit }: StepReviewProps) {
	const normalizedValues = normalizeValues(values);

	return (
		<>
			<StepHeading
				title="Vérification"
				description="Vérifiez vos informations avant de créer votre espace."
			/>
			{onboardingSteps.map((step, index) => (
				<section
					key={step.title}
					className="rounded-md border border-slate-200 p-4"
				>
					<div className="mb-3 flex items-center justify-between">
						<h2 className="font-medium text-slate-900">
							{step.title}
						</h2>
						<Button
							variant="outline"
							size="sm"
							aria-label={`Modifier : ${step.title}`}
							onClick={() => onEdit(index)}
						>
							Modifier
						</Button>
					</div>
					<dl className="grid gap-3 sm:grid-cols-2">
						{step.fields.map((field) => (
							<div key={field} className="min-w-0">
								<dt className="text-xs text-slate-500">
									{fieldLabels[field]}
								</dt>
								<dd className="text-sm break-words text-slate-900">
									{formatValue(
										field,
										normalizedValues[field],
									) || "—"}
								</dd>
							</div>
						))}
					</dl>
				</section>
			))}
		</>
	);
}
