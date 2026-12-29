import { cn } from "@ae-invoice/ui";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface PageSectionProps {
	id?: string;
	icon?: LucideIcon;
	title?: string;
	description?: string;
	action?: ReactNode;
	children: ReactNode;
	className?: string;
}

export function PageSection({
	id,
	icon: Icon,
	title,
	description,
	action,
	children,
	className,
}: PageSectionProps) {
	return (
		<section
			id={id}
			className={cn(
				"flex bg-white border border-neutral-300 rounded-lg shadow-md flex-col gap-4 px-6 py-5",
			)}
		>
			{title && (
				<header className="flex flex-row items-start gap-4">
					{Icon && (
						<Icon
							strokeWidth={1.5}
							className="size-8 text-neutral-500"
						/>
					)}
					<div className="flex-auto">
						<div className={cn("font-medium text-lg")}>{title}</div>
						{description && (
							<div className={cn("text-gray-600 text-sm")}>
								{description}
							</div>
						)}
					</div>
					<div>{action}</div>
				</header>
			)}
			<div className={cn(className)}>{children}</div>
		</section>
	);
}
