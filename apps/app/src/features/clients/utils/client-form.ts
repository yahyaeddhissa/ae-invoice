import type { Client, ClientInput } from "#/features/clients/data";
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

export type ClientType = Client["type"];

export const clientTextFields = [
	"code",
	"displayName",
	"legalName",
	"ice",
	"if",
	"tp",
	"rc",
	"rcCity",
	"cnssNumber",
	"email",
	"phone",
	"mobile",
	"website",
	"addressLine1",
	"addressLine2",
	"postalCode",
	"city",
] as const;

export type ClientTextField = (typeof clientTextFields)[number];

export interface ClientFormValues extends Record<ClientTextField, string> {
	type: ClientType;
	isActive: boolean;
}

export const defaultValues: ClientFormValues = {
	type: "COMPANY",
	isActive: true,
	code: "",
	displayName: "",
	legalName: "",
	ice: "",
	if: "",
	tp: "",
	rc: "",
	rcCity: "",
	cnssNumber: "",
	email: "",
	phone: "",
	mobile: "",
	website: "",
	addressLine1: "",
	addressLine2: "",
	postalCode: "",
	city: "",
};

export const clientTypeOptions: FieldOption[] = [
	{ value: "COMPANY", label: "Société" },
	{ value: "INDIVIDUAL", label: "Particulier" },
];

const requiredFields: readonly ClientTextField[] = [
	"code",
	"displayName",
	"legalName",
	"addressLine1",
	"city",
];

const validators: Partial<
	Record<ClientTextField, (value: string) => string | undefined>
> = {
	ice: validateIce,
	if: validateDigits,
	tp: validateDigits,
	cnssNumber: validateDigits,
	email: validateEmail,
	phone: validatePhone,
	mobile: validatePhone,
	website: validateWebsite,
};

const normalizers: Partial<Record<ClientTextField, (value: string) => string>> =
	{
		ice: removeSpaces,
		if: removeSpaces,
		tp: removeSpaces,
		cnssNumber: removeSpaces,
		phone: normalizePhone,
		mobile: normalizePhone,
		website: normalizeWebsite,
	};

/** The ICE identifies a company, so it is required only for companies. */
export function isRequired(field: ClientTextField, values: ClientFormValues) {
	if (field === "ice") return values.type === "COMPANY";
	return requiredFields.includes(field);
}

export function getFieldError(
	field: ClientTextField,
	values: ClientFormValues,
) {
	const value = values[field];
	if (!value) {
		return isRequired(field, values)
			? "Ce champ est obligatoire."
			: undefined;
	}
	return validators[field]?.(value);
}

export function normalizeValues(values: ClientFormValues): ClientFormValues {
	const normalized = { ...values };
	for (const field of clientTextFields) {
		const normalize =
			normalizers[field] ?? ((value: string) => value.trim());
		normalized[field] = normalize(values[field]);
	}
	return normalized;
}

export function toClientInput(values: ClientFormValues): ClientInput {
	const { type, isActive, ...text } = normalizeValues(values);
	return {
		...text,
		type,
		isActive,
		// The form doesn't ask for these yet, so they are stored empty or with
		// the default country.
		state: "",
		countryCode: "MA",
	};
}
