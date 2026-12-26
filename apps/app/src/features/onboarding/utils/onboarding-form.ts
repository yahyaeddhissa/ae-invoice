import type { ActivityCategory, User } from "#/features/users";
import type { FieldOption } from "@ae-invoice/ui";

export type OnboardingValues = Record<
	Exclude<keyof User, "id" | "createdAt" | "updatedAt">,
	string
>;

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

function removeSpaces(value: string) {
	return value.replace(/\s/g, "");
}

function normalizePhone(value: string) {
	return value
		.replace(/[\s().-]/g, "")
		.replace(/^00/, "+")
		.replace(/^\+2120?/, "0")
		.replace(/^0/, "+212");
}

function normalizeWebsite(value: string) {
	const website = value.trim();
	if (!website || /^[a-z][a-z\d+.-]*:\/\//i.test(website)) return website;
	return `https://${website}`;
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

function isWebsite(value: string) {
	if (!URL.canParse(value)) return false;
	const { protocol, hostname } = new URL(value);
	return /^https?:$/.test(protocol) && hostname.includes(".");
}

function validateDigits(value: string) {
	return /^\d+$/.test(value)
		? undefined
		: "Ce numéro ne doit contenir que des chiffres.";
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
	ice: (value) =>
		/^\d{15}$/.test(value)
			? undefined
			: "L'ICE doit contenir exactement 15 chiffres.",
	if: validateDigits,
	tp: validateDigits,
	cnssNumber: validateDigits,
	email: (value) =>
		/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
			? undefined
			: "Saisissez une adresse email valide.",
	phone: (value) =>
		/^\+212[5-8]\d{8}$/.test(value)
			? undefined
			: "Saisissez un numéro marocain valide, par exemple 06 12 34 56 78.",
	website: (value) =>
		isWebsite(value) ? undefined : "Saisissez une adresse web valide.",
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

export function createUser(values: OnboardingValues): User {
	const { activityCategory, ...profile } = normalizeValues(values);
	if (!isActivityCategory(activityCategory)) {
		throw new Error(`Invalid activity category: "${activityCategory}"`);
	}
	const now = new Date().toISOString();
	return {
		...profile,
		activityCategory,
		id: crypto.randomUUID(),
		createdAt: now,
		updatedAt: now,
	};
}
