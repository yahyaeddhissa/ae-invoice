import type { Workspace } from "#/database/client";
import { Button } from "@ae-invoice/ui";
import { Link } from "@tanstack/react-router";
import { UserCircleIcon } from "lucide-react";
import { useState } from "react";

import { resetPassword, unlock } from "../utils/session";
import { AuthLayout } from "./auth-layout";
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
			<AuthLayout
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
				<OtherLinks />
			</AuthLayout>
		);
	}

	if (isResetting) {
		return (
			<AuthLayout
				title="Mot de passe oublié"
				description="Saisissez le code de récupération reçu à la création de votre espace, puis choisissez un nouveau mot de passe."
			>
				<ResetPasswordForm
					onSubmit={async (recoveryCode, password) => {
						await resetPassword(
							workspace.id,
							recoveryCode,
							password,
						);
						onUnlock();
					}}
					onCancel={() => setIsResetting(false)}
				/>
			</AuthLayout>
		);
	}

	return (
		<AuthLayout
			title={workspace.name}
			description="Saisissez votre mot de passe pour ouvrir votre espace."
		>
			<UnlockForm
				onSubmit={async (password) => {
					await unlock(workspace.id, password);
					onUnlock();
				}}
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
				<OtherLinks />
			)}
		</AuthLayout>
	);
}

const linkStyles =
	"self-start text-sm font-medium text-slate-900 underline-offset-4 hover:underline";

function OtherLinks() {
	return (
		<div className="flex flex-col gap-3">
			<Link to="/onboarding" className={linkStyles}>
				Créer un autre espace
			</Link>
			<Link to="/restore" className={linkStyles}>
				Restaurer une sauvegarde
			</Link>
		</div>
	);
}
