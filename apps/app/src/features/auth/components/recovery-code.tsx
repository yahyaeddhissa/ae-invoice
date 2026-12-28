import { Button } from "@ae-invoice/ui";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

interface RecoveryCodeProps {
	code: string;
	onContinue: () => void;
}

export function RecoveryCode({ code, onContinue }: RecoveryCodeProps) {
	const [isCopied, setIsCopied] = useState(false);
	const [isSaved, setIsSaved] = useState(false);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(code);
			setIsCopied(true);
		} catch (error) {
			// The code can still be selected by hand.
			console.error("Error copying the recovery code:", error);
		}
	};

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-wrap items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
				<code className="flex-auto text-lg font-medium text-slate-900 select-all">
					{code}
				</code>
				<Button
					variant="outline"
					onClick={copy}
					leftIcon={
						isCopied ? (
							<CheckIcon aria-hidden="true" />
						) : (
							<CopyIcon aria-hidden="true" />
						)
					}
				>
					{isCopied ? "Copié" : "Copier"}
				</Button>
			</div>
			<label className="flex items-start gap-2 text-sm text-slate-900">
				<input
					type="checkbox"
					className="mt-0.5 size-4 accent-slate-900"
					checked={isSaved}
					onChange={(event) => setIsSaved(event.target.checked)}
				/>
				J'ai conservé ce code en lieu sûr, ailleurs que sur cet
				appareil.
			</label>
			<Button
				className="self-end"
				disabled={!isSaved}
				onClick={onContinue}
			>
				Accéder à mon espace
			</Button>
		</div>
	);
}
