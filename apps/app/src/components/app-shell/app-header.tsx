import { lock } from "#/features/auth";
import { useProfile } from "#/features/profile";
import { Button, cn } from "@ae-invoice/ui";
import { LockIcon } from "lucide-react";
import { AppBreadcrumbs } from "./app-breadcrumbs";

export const AppHeader = () => {
	const { firstName, lastName } = useProfile();

	return (
		<header
			className={cn("sticky top-0 py-1 bg-neutral-100 flex-none z-50")}
		>
			<div className="rounded-md text-white gap-6 flex items-center px-6 bg-neutral-800 h-14">
				<div className="text-2xl flex-none font-medium">AE-Invoice</div>
				<div className="flex-auto">Search</div>
				<div className="flex-none">
					{firstName} {lastName}
				</div>
				<Button
					variant="ghost"
					size="sm"
					leftIcon={<LockIcon aria-hidden="true" />}
					onClick={() => void lock()}
				>
					Verrouiller
				</Button>
			</div>
			<div className="px-6 h-7 flex items-center text-sm">
				<AppBreadcrumbs />
			</div>
		</header>
	);
};

AppHeader.displayName = "AppHeader";
