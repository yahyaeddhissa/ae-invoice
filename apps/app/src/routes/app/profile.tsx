import { Page, PageContent, PageHeader, PageSection } from "#/components/page";
import { useProfile } from "#/features/profile";
import { ChangePasswordForm } from "#/features/profile/components/change-password-form";
import { ProfileForm } from "#/features/profile/components/profile-form";
import { ProfileLogo } from "#/features/profile/components/profile-logo";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { IdCardIcon, LockIcon, UserCircleIcon } from "lucide-react";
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
		<Page>
			<PageHeader
				title="Mon profil"
				description="Gérez les informations de votre profil"
			/>
			<PageContent>
				<PageSection
					icon={UserCircleIcon}
					title="Photo de profil"
					description="Votre photo de profil sera affichée sur les factures et autres documents si le modèle choisi le prévoit."
				>
					<h2 className="text-lg font-semibold text-slate-900">
						Logo
					</h2>
					<ProfileLogo logoId={profile.logoId} onChange={refresh} />
				</PageSection>
				<PageSection
					icon={IdCardIcon}
					title="Informations du profil"
					description="Ces informations seront affichées sur vos factures et autres documents."
				>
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
				</PageSection>
				<PageSection
					icon={LockIcon}
					title="Mot de passe"
					description="Vos données et votre code de récupération ne changent pas. Les sauvegardes déjà téléchargées gardent l'ancien mot de passe."
				>
					<ChangePasswordForm />
				</PageSection>
			</PageContent>
		</Page>
	);
}
