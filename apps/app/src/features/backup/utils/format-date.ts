const formatter = new Intl.DateTimeFormat("fr-FR", {
	dateStyle: "long",
	timeStyle: "short",
});

export function formatDate(date: string) {
	return formatter.format(new Date(date));
}
