import { createFileRoute, Outlet } from "@tanstack/react-router";
import { UserPlusIcon } from "lucide-react";

export const Route = createFileRoute("/onboarding")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: UserPlusIcon,
			title: "Créer votre espace",
		},
	},
});

function RouteComponent() {
	return (
		<div className="min-h-screen bg-neutral-100 px-4 py-10">
			<div className="mx-auto flex max-w-2xl flex-col gap-6">
				<div className="text-lg font-semibold text-slate-900">
					AE-Invoice
				</div>
				<main className="rounded-xl border border-neutral-300 bg-white p-6 shadow-lg sm:p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
