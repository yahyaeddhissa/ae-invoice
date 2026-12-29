import type { ReactNode } from "react";

export function PageHeader({
	title,
	description,
	actions,
}: {
	title: string;
	description?: string;
	actions?: ReactNode;
}) {
	return (
		<header className="flex flex-row gap-3 pb-5 pt-2">
			<div className="flex flex-auto flex-col gap-1">
				<h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
					{title}
				</h1>
				{description ? (
					<p className="text-base text-neutral-500">{description}</p>
				) : null}
			</div>
			{actions ? (
				<div className="flex shrink-0 items-center gap-2">
					{actions}
				</div>
			) : null}
		</header>
	);
}
