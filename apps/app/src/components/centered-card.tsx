import { cn } from "@ae-invoice/ui";
import type { ReactNode } from "react";

interface CenteredCardProps {
	/** Sets the maximum width. */
	className?: string;
	children: ReactNode;
}

/** Layout of the pages outside of the app shell. */
export function CenteredCard({ className, children }: CenteredCardProps) {
	return (
		<div className="min-h-screen bg-neutral-100 px-4 py-10">
			<div className={cn("mx-auto flex flex-col gap-6", className)}>
				<div className="text-lg font-semibold text-slate-900">
					AE-Invoice
				</div>
				<main className="rounded-xl border border-neutral-300 bg-white p-6 shadow-lg sm:p-8">
					{children}
				</main>
			</div>
		</div>
	);
}
