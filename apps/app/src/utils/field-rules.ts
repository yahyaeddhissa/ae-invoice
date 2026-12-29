/** Shared normalizers and validators for Moroccan business forms. */

export function removeSpaces(value: string) {
	return value.replace(/\s/g, "");
}

export function normalizePhone(value: string) {
	return value
		.replace(/[\s().-]/g, "")
		.replace(/^00/, "+")
		.replace(/^\+2120?/, "0")
		.replace(/^0/, "+212");
}

export function normalizeWebsite(value: string) {
	const website = value.trim();
	if (!website || /^[a-z][a-z\d+.-]*:\/\//i.test(website)) return website;
	return `https://${website}`;
}

function isWebsite(value: string) {
	if (!URL.canParse(value)) return false;
	const { protocol, hostname } = new URL(value);
	return /^https?:$/.test(protocol) && hostname.includes(".");
}

export function validateDigits(value: string) {
	return /^\d+$/.test(value)
		? undefined
		: "Ce numéro ne doit contenir que des chiffres.";
}

export function validateIce(value: string) {
	return /^\d{15}$/.test(value)
		? undefined
		: "L'ICE doit contenir exactement 15 chiffres.";
}

export function validateEmail(value: string) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
		? undefined
		: "Saisissez une adresse email valide.";
}

export function validatePhone(value: string) {
	return /^\+212[5-8]\d{8}$/.test(value)
		? undefined
		: "Saisissez un numéro marocain valide, par exemple 06 12 34 56 78.";
}

export function validateWebsite(value: string) {
	return isWebsite(value) ? undefined : "Saisissez une adresse web valide.";
}
