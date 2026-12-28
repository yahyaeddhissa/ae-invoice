import { useProfile } from "#/features/profile";
import { ProfileForm } from "#/features/profile/components/profile-form";
import { ProfileLogo } from "#/features/profile/components/profile-logo";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { UserCircleIcon } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/app/profile")({
	component: RouteComponent,
	staticData: {
		pageMeta: {
			icon: UserCircleIcon,
			title: "Profil",
		},
	},
});

function RouteComponent() {
	const profile = useProfile();
	const router = useRouter();
	const [isSaved, setIsSaved] = useState(false);

	const refresh = () => router.invalidate();

	return (
		<div className="flex max-w-3xl flex-col gap-10 p-6">
			<section className="flex flex-col gap-4">
				<h2 className="text-lg font-semibold text-slate-900">Logo</h2>
				<ProfileLogo logoId={profile.logoId} onChange={refresh} />
			</section>
			<div className="flex flex-col gap-6">
				{isSaved && (
					<p role="status" className="text-sm text-emerald-700">
						Profil enregistré.
					</p>
				)}
				<ProfileForm
					profile={profile}
					onSaved={() => {
						setIsSaved(true);
						void refresh();
					}}
				/>
			</div>
		</div>
	);
}
