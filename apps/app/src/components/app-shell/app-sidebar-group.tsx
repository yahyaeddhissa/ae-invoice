import { cn } from "@ae-invoice/ui";
import type { ReactNode } from "react";

export interface AppSidebarGroupProps {
	title?: string;
	children: ReactNode;
}

export function AppSidebarGroup({ title, children }: AppSidebarGroupProps) {
	return (
		<div>
			{title && (
				<div className="px-2 py-2 font-medium text-neutral-500 text-xs uppercase">
					{title}
				</div>
			)}
			<div className={cn("flex flex-col gap-0")}>{children}</div>
		</div>
	);
}
