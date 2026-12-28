import { cn } from "@ae-invoice/ui";
import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

interface AppShellProps {
	children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
	return (
		<div
			className={cn(
				"px-1 bg-neutral-100 flex flex-col w-screen min-w-screen min-h-screen h-auto",
			)}
		>
			<AppHeader />
			<div className="flex flex-row flex-auto pr-4">
				<div className="flex-none">
					<AppSidebar />
				</div>
				<div
					className={cn(
						"flex-auto",
						// "rounded-xl border border-neutral-300 bg-white shadow-lg",
					)}
				>
					{children}
				</div>
			</div>
			<footer className="sticky flex-none bottom-0 pb-1">
				<div className="bg-white rounded-md border border-neutral-300 shadow h-7 px-5 flex flex-row items-center">
					<div className="text-xs flex-auto flex items-center justify-center text-center font-medium text-neutral-600">
						Copyright &copy; {new Date().getFullYear()} Yahya
						Eddhissa. Tous droits réservés.
					</div>
				</div>
			</footer>
		</div>
	);
};

AppShell.displayName = "AppShell";
