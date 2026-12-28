import type { Workspace } from "#/database/client";
import { Button } from "@ae-invoice/ui";
import { Link } from "@tanstack/react-router";
import { UserCircleIcon } from "lucide-react";
import { useState } from "react";

import { ResetPasswordForm } from "./reset-password-form";
import { UnlockForm } from "./unlock-form";

interface LoginProps {
	workspaces: readonly Workspace[];
	onUnlock: () => void;
}

export function Login({ workspaces, onUnlock }: LoginProps) {
	const [workspace, setWorkspace] = useState(
		workspaces.length === 1 ? workspaces[0] : undefined,
	);
	const [isResetting, setIsResetting] = useState(false);

	if (!workspace) {
		return (
			<LoginLayout
				title="Choisissez votre espace"
				description="Les espaces enregistrés sur cet appareil."
			>
				<ul className="flex flex-col gap-2">
					{workspaces.map((item) => (
						<li key={item.id}>
							<Button
								variant="outline"
								className="w-full justify-start"
								leftIcon={<UserCircleIcon aria-hidden="true" />}
								onClick={() => setWorkspace(item)}
							>
								{item.name}
							</Button>
						</li>
					))}
				</ul>
				<NewWorkspaceLink />
			</LoginLayout>
		);
	}

	if (isResetting) {
		return (
			<LoginLayout
				title="Mot de passe oublié"
				description="Saisissez le code de récupération reçu à la création de votre espace, puis choisissez un nouveau mot de passe."
			>
				<ResetPasswordForm
					workspace={workspace}
					onUnlock={onUnlock}
					onCancel={() => setIsResetting(false)}
				/>
			</LoginLayout>
		);
	}

	return (
		<LoginLayout
			title={workspace.name}
			description="Saisissez votre mot de passe pour ouvrir votre espace."
		>
			<UnlockForm
				workspace={workspace}
				onUnlock={onUnlock}
				onForgotPassword={() => setIsResetting(true)}
			/>
			{workspaces.length > 1 ? (
				<Button
					variant="link"
					className="self-start px-0"
					onClick={() => setWorkspace(undefined)}
				>
					Changer d'espace
				</Button>
			) : (
				<NewWorkspaceLink />
			)}
		</LoginLayout>
	);
}

interface LoginLayoutProps {
	title: string;
	description: string;
	children: React.ReactNode;
}

function LoginLayout({ title, description, children }: LoginLayoutProps) {
	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold break-words text-slate-900">
					{title}
				</h1>
				<p className="text-sm text-slate-500">{description}</p>
			</div>
			{children}
		</div>
	);
}

function NewWorkspaceLink() {
	return (
		<Link
			to="/onboarding"
			className="self-start text-sm font-medium text-slate-900 underline-offset-4 hover:underline"
		>
			Créer un autre espace
		</Link>
	);
}
