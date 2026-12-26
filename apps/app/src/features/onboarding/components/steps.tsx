import {
	DateField,
	RadioGroupField,
	TextField,
	type FormStore,
} from "@ae-invoice/ui";
import type { ReactNode } from "react";

import {
	activityCategoryOptions,
	fieldLabels,
	getToday,
	type OnboardingField,
	type OnboardingValues,
} from "../utils/onboarding-form";

export interface OnboardingStep {
	title: string;
	description: string;
	fields: readonly OnboardingField[];
	render: (names: FormStore<OnboardingValues>["names"]) => ReactNode;
}

export const onboardingSteps: readonly OnboardingStep[] = [
	{
		title: "Identité",
		description: "Tel qu'indiqué sur votre carte nationale d'identité.",
		fields: ["firstName", "lastName", "cnie"],
		render: (names) => (
			<>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={names.firstName}
						label={fieldLabels.firstName}
						autoComplete="given-name"
						required
					/>
					<TextField
						name={names.lastName}
						label={fieldLabels.lastName}
						autoComplete="family-name"
						required
					/>
				</div>
				<TextField
					name={names.cnie}
					label={fieldLabels.cnie}
					placeholder="AB123456"
					autoComplete="off"
					required
				/>
			</>
		),
	},
	{
		title: "Auto-entreprise",
		description:
			"Ces informations figurent sur vos documents d'inscription au registre national.",
		fields: [
			"rnaeNumber",
			"registrationDate",
			"activityCategory",
			"activityLabel",
			"ice",
			"if",
			"tp",
			"cnssNumber",
		],
		render: (names) => (
			<>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={names.rnaeNumber}
						label={fieldLabels.rnaeNumber}
						autoComplete="off"
						required
					/>
					<DateField
						name={names.registrationDate}
						label={fieldLabels.registrationDate}
						max={getToday()}
						required
					/>
				</div>
				<RadioGroupField
					name={names.activityCategory}
					label={fieldLabels.activityCategory}
					options={activityCategoryOptions}
					required
				/>
				<TextField
					name={names.activityLabel}
					label={fieldLabels.activityLabel}
					placeholder="Développement informatique"
					required
				/>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={names.ice}
						label={fieldLabels.ice}
						description="15 chiffres"
						inputMode="numeric"
						autoComplete="off"
						required
					/>
					<TextField
						name={names.if}
						label={fieldLabels.if}
						inputMode="numeric"
						autoComplete="off"
						required
					/>
					<TextField
						name={names.tp}
						label={fieldLabels.tp}
						inputMode="numeric"
						autoComplete="off"
						required
					/>
					<TextField
						name={names.cnssNumber}
						label={fieldLabels.cnssNumber}
						inputMode="numeric"
						autoComplete="off"
						required
					/>
				</div>
			</>
		),
	},
	{
		title: "Coordonnées",
		description: "Vos coordonnées professionnelles et votre adresse.",
		fields: [
			"email",
			"phone",
			"website",
			"addressLine1",
			"addressLine2",
			"city",
		],
		render: (names) => (
			<>
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField
						name={names.email}
						label={fieldLabels.email}
						type="email"
						autoComplete="email"
						required
					/>
					<TextField
						name={names.phone}
						label={fieldLabels.phone}
						type="tel"
						placeholder="06 12 34 56 78"
						autoComplete="tel"
						required
					/>
				</div>
				<TextField
					name={names.website}
					label={`${fieldLabels.website} (facultatif)`}
					inputMode="url"
					autoComplete="url"
				/>
				<TextField
					name={names.addressLine1}
					label={fieldLabels.addressLine1}
					autoComplete="address-line1"
					required
				/>
				<TextField
					name={names.addressLine2}
					label={`${fieldLabels.addressLine2} (facultatif)`}
					autoComplete="address-line2"
				/>
				<TextField
					name={names.city}
					label={fieldLabels.city}
					autoComplete="address-level2"
					required
				/>
			</>
		),
	},
];
