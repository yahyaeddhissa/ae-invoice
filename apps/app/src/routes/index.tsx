import { CenteredCard } from "#/components/centered-card";
import { database } from "#/database/client";
import { isUnlocked, Login } from "#/features/auth";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { LockIcon } from "lucide-react";

interface HomeSearch {
	/** Page to open once unlocked. */
	redirect?: string;
}

export const Route = createFileRoute("/")({
	validateSearch: (search): HomeSearch => {
		const target = search.redirect;
		const isValid =
			typeof target === "string" && /^\/app(?![^/?#])/.test(target);
		// The router keeps the original value unless it's overwritten.
		return { redirect: isValid ? target : undefined };
	},
	beforeLoad: () => {
		if (isUnlocked()) throw redirect({ to: "/app" });
	},
	loader: async () => {
		const workspaces = await database.listWorkspaces();
		if (workspaces.length === 0) throw redirect({ to: "/onboarding" });
		return { workspaces };
	},
	component: Home,
	errorComponent: HomeError,
	staticData: {
		pageMeta: {
			icon: LockIcon,
			title: "Connexion",
		},
	},
});

function Home() {
	const { workspaces } = Route.useLoaderData();
	const { redirect: target = "/app" } = Route.useSearch();
	const router = useRouter();

	return (
		<CenteredCard className="max-w-md">
			<Login
				workspaces={workspaces}
				onUnlock={() => router.history.replace(target)}
			/>
		</CenteredCard>
	);
}

function HomeError() {
	return (
		<CenteredCard className="max-w-md">
			<p role="alert" className="text-sm text-red-600">
				Impossible d'accéder au stockage de cet appareil. Vérifiez que
				vous n'êtes pas en navigation privée et que votre navigateur est
				à jour, puis rechargez la page.
			</p>
		</CenteredCard>
	);
}
