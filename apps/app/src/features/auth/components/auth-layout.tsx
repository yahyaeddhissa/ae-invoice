import type { ReactNode } from "react";

interface AuthLayoutProps {
	title: string;
	description: string;
	children: ReactNode;
}

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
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
