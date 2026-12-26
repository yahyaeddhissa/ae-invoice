import { cn } from "@ae-invoice/ui";
import { Link, type LinkOptions } from "@tanstack/react-router";
import {
	ChevronDownIcon,
	CornerDownRightIcon,
	DotIcon,
	type LucideIcon,
} from "lucide-react";
import { Children, type MouseEvent, type ReactNode, useState } from "react";

interface AppSidebarItemProps {
	icon?: LucideIcon;
	label: ReactNode;
	children?: ReactNode;
	count?: number | string;
	linkOptions?: LinkOptions;
	onClick?: (event: MouseEvent<any>) => void;
	isDisabled?: boolean;
}

export const AppSidebarItem = ({
	icon: Icon = DotIcon,
	label,
	children,
	count,
	onClick,
	linkOptions,
	isDisabled = false,
}: AppSidebarItemProps) => {
	const isExpandable = Boolean(children);
	const [isExpanded, setIsExpanded] = useState(false);

	const handleToggle = () => {
		if (isExpandable) {
			setIsExpanded((prev) => !prev);
		}
	};

	const handleClick = (event: MouseEvent<any>) => {
		if (isExpandable) {
			handleToggle();
		}
		onClick?.(event);
	};

	const Component = linkOptions ? Link : "button";

	return (
		<div className="w-full">
			<Component
				onClick={handleClick}
				{...linkOptions}
				disabled={isDisabled}
				aria-expanded={isExpandable ? isExpanded : undefined}
				activeOptions={
					linkOptions
						? {
								exact: true,
								includeHash: true,
								includeSearch: true,
								explicitUndefined: true,
							}
						: undefined
				}
				className={cn(
					"group w-full text-start cursor-pointer rounded-md flex flex-row items-center gap-2",
					"px-2 py-1.5 text-neutral-700",
					"transition-all duration-200",
					"bg-transparent hover:bg-black/5",
					"[&.active]:bg-black/5 [&.active]:text-primary",
					isDisabled &&
						"pointer-events-none cursor-not-allowed opacity-50",
				)}
			>
				<Icon className="size-4.5 flex-none" />
				<div className="text-sm font-medium flex-auto">{label}</div>
				{count !== undefined && (
					<span className="ml-auto text-xs font-semibold text-neutral-500">
						{count}
					</span>
				)}
				{isExpandable && (
					<ChevronDownIcon
						className={cn(
							"size-4 text-neutral-500 transition-transform duration-200",

							!isExpanded && "-rotate-90",
							isExpanded && "rotate-180",
						)}
					/>
				)}
			</Component>
			{isExpandable && (
				<Collapsible isExpanded={isExpanded}>{children}</Collapsible>
			)}
		</div>
	);
};

interface CollapsibleProps {
	isExpanded: boolean;
	className?: string;
	children: ReactNode;
}

function Collapsible({ isExpanded, className, children }: CollapsibleProps) {
	return (
		<div
			className={cn(
				"grid transition-all duration-200",
				isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
				className,
			)}
		>
			<div className="overflow-hidden pl-3.5 pt-0.5">
				{Children.toArray(children).map((child, index) => (
					<div
						key={index}
						className="flex relative flex-row gap-1 items-center group"
					>
						<CornerDownRightIcon
							strokeWidth={1.5}
							className="size-5 text-neutral-300 transition-all duration-200 group-hover:text-neutral-400"
						/>
						<div className="flex-auto">{child}</div>
					</div>
				))}
			</div>
		</div>
	);
}
