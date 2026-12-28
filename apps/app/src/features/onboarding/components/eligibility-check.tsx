import { Button } from "@ae-invoice/ui";
import { Link } from "@tanstack/react-router";
import { ExternalLinkIcon } from "lucide-react";
import { useState } from "react";

import { StepHeading } from "./step-heading";

const RNAE_URL = "https://rn.ae.gov.ma";

interface EligibilityCheckProps {
	onConfirm: () => void;
}

export function EligibilityCheck({ onConfirm }: EligibilityCheckProps) {
	const [isBlocked, setIsBlocked] = useState(false);

	if (isBlocked) {
		return (
			<div className="flex flex-col gap-6">
				<StepHeading
					key="blocked"
					title="Inscrivez-vous d'abord au registre national"
					description="AE-Invoice est réservé aux auto-entrepreneurs inscrits au Registre National de l'Auto-Entrepreneur (RNAE). Faites votre demande sur le portail officiel, puis revenez créer votre espace avec votre numéro d'inscription."
				/>
				<div className="flex flex-wrap gap-3">
					<Button
						render={
							<a
								href={RNAE_URL}
								target="_blank"
								rel="noreferrer"
							/>
						}
						rightIcon={<ExternalLinkIcon aria-hidden="true" />}
					>
						Aller sur le portail du RNAE
					</Button>
					<Button
						variant="outline"
						onClick={() => setIsBlocked(false)}
					>
						Retour
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<StepHeading
				key="question"
				title="Êtes-vous inscrit au Registre National de l'Auto-Entrepreneur ?"
				description="Munissez-vous de votre certificat d'inscription ou de votre carte d'auto-entrepreneur. Vos informations restent sur cet appareil."
			/>
			<div className="flex flex-wrap gap-3">
				<Button onClick={onConfirm}>Oui, je suis inscrit</Button>
				<Button variant="outline" onClick={() => setIsBlocked(true)}>
					Non, pas encore
				</Button>
			</div>
			<Link
				to="/restore"
				className="self-start text-sm font-medium text-slate-900 underline-offset-4 hover:underline"
			>
				J'ai déjà une sauvegarde
			</Link>
		</div>
	);
}
