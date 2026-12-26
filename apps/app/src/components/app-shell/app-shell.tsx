import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { cn } from "@ae-invoice/ui";
import { AppSidebar } from "./app-sidebar";

interface AppShellProps {
	children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
	return (
		<div
			className={cn(
				"px-1 bg-neutral-100 w-screen min-w-screen min-h-screen h-auto",
			)}
		>
			<AppHeader />
			<div className="flex flex-row">
				<div className="flex-none">
					<AppSidebar />
				</div>
				<div className="flex-auto rounded-xl border border-neutral-300 bg-white shadow-lg">
					{children}
				</div>
			</div>
		</div>
	);
};

AppShell.displayName = "AppShell";
