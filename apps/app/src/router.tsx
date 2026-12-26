import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import type { LucideIcon } from "lucide-react";

export function createAppRouter() {
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
		context: {},
	});

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof createAppRouter>;
	}

	interface StaticDataRouteOption {
		pageMeta: {
			icon?: LucideIcon;
			title: string;
			description?: string;
		};
	}

	interface TLoaderData {
		pageMeta?: {
			icon?: LucideIcon;
			title: string;
			description?: string;
		};
	}
}
