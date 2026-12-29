import type { ActivityCategory, ProfileDetails } from "#/features/profile";
import {
	normalizePhone,
	normalizeWebsite,
	removeSpaces,
	validateDigits,
	validateEmail,
	validateIce,
	validatePhone,
	validateWebsite,
} from "#/utils/field-rules";
import type { FieldOption } from "@ae-invoice/ui";

export type OnboardingValues = Record<keyof ProfileDetails, string>;

export type OnboardingField = keyof OnboardingValues;

export const defaultValues: OnboardingValues = {
	firstName: "",
	lastName: "",
	cnie: "",
	rnaeNumber: "",
	registrationDate: "",
	activityCategory: "",
	activityLabel: "",
	ice: "",
	if: "",
	tp: "",
	cnssNumber: "",
	email: "",
	phone: "",
	website: "",
	addressLine1: "",
	addressLine2: "",
	city: "",
};

export const fieldLabels: Record<OnboardingField, string> = {
	firstName: "Prénom",
	lastName: "Nom",
	cnie: "Numéro de CNIE",
	rnaeNumber: "Numéro d'inscription au RNAE",
	registrationDate: "Date d'inscription",
	activityCategory: "Catégorie d'activité",
	activityLabel: "Activité exercée",
	ice: "ICE",
	if: "Identifiant fiscal (IF)",
	tp: "Taxe professionnelle (TP)",
	cnssNumber: "Numéro CNSS",
	email: "Email",
	phone: "Téléphone",
	website: "Site web",
	addressLine1: "Adresse",
	addressLine2: "Complément d'adresse",
	city: "Ville",
};

const activityCategoryLabels: Record<ActivityCategory, string> = {
	COMMERCIAL_INDUSTRIAL_ARTISANAL: "Commerciale, industrielle ou artisanale",
	SERVICES: "Prestation de services",
};

export const activityCategoryOptions: FieldOption[] = Object.entries(
	activityCategoryLabels,
).map(([value, label]) => ({ value, label }));

function isActivityCategory(value: string): value is ActivityCategory {
	return Object.hasOwn(activityCategoryLabels, value);
}

const optionalFields: readonly OnboardingField[] = ["website", "addressLine2"];

/** Today in the user's time zone, as `YYYY-MM-DD`. */
export function getToday() {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${now.getFullYear()}-${month}-${day}`;
}

const normalizers: Partial<Record<OnboardingField, (value: string) => string>> =
	{
		cnie: (value) => removeSpaces(value).toUpperCase(),
		rnaeNumber: removeSpaces,
		ice: removeSpaces,
		if: removeSpaces,
		tp: removeSpaces,
		cnssNumber: removeSpaces,
		phone: normalizePhone,
		website: normalizeWebsite,
	};

export function normalizeValues(values: OnboardingValues): OnboardingValues {
	const normalized = { ...values };
	for (const field of Object.keys(values) as OnboardingField[]) {
		const normalize = normalizers[field];
		const value = values[field];
		normalized[field] = normalize ? normalize(value) : value.trim();
	}
	return normalized;
}

const validators: Partial<
	Record<OnboardingField, (value: string) => string | undefined>
> = {
	cnie: (value) =>
		/^[A-Z]{1,2}\d{1,7}$/.test(value)
			? undefined
			: "Saisissez une ou deux lettres suivies de chiffres, par exemple AB123456.",
	registrationDate: (value) =>
		value <= getToday()
			? undefined
			: "La date d'inscription ne peut pas être dans le futur.",
	activityCategory: (value) =>
		isActivityCategory(value)
			? undefined
			: "Sélectionnez une catégorie d'activité.",
	ice: validateIce,
	if: validateDigits,
	tp: validateDigits,
	cnssNumber: validateDigits,
	email: validateEmail,
	phone: validatePhone,
	website: validateWebsite,
};

export function getFieldError(field: OnboardingField, value: string) {
	if (!value) {
		return optionalFields.includes(field)
			? undefined
			: "Ce champ est obligatoire.";
	}
	return validators[field]?.(value);
}

export function formatValue(field: OnboardingField, value: string) {
	if (field === "activityCategory" && isActivityCategory(value)) {
		return activityCategoryLabels[value];
	}
	if (field === "registrationDate") {
		return value.split("-").reverse().join("/");
	}
	return value;
}

export function getProfileDetails(values: OnboardingValues): ProfileDetails {
	const { activityCategory, ...details } = normalizeValues(values);
	if (!isActivityCategory(activityCategory)) {
		throw new Error(`Invalid activity category: "${activityCategory}"`);
	}
	return { ...details, activityCategory };
}
