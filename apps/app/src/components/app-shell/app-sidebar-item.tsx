import { cn } from "@ae-invoice/ui";
import { isFunction } from "es-toolkit";
import { ChevronDownIcon, type LucideIcon } from "lucide-react";
import {
	type ComponentType,
	type MouseEvent,
	type ReactNode,
	useState,
} from "react";

interface AppSidebarItemProps {
	icon: LucideIcon;
	label: ReactNode;
	children?: ReactNode;
	count?: number | string;
	href?: string;
	onClick?: (event: MouseEvent<any>) => void;
	asComponent?: ComponentType<any>;
	isActive?: boolean | (() => boolean);
	isDisabled?: boolean;
}

export const AppSidebarItem = ({
	icon: Icon,
	label,
	children,
	count,
	onClick,
	asComponent,
	isActive = false,
	isDisabled = false,
	...props
}: AppSidebarItemProps) => {
	const isExpandable = Boolean(children);
	const [isExpanded, setIsExpanded] = useState(false);

	const handleToggle = () => {
		if (isExpandable) {
			setIsExpanded((prev) => !prev);
		}
	};

	const Component = isExpandable ? "button" : (asComponent ?? "button");

	const handleClick = (event: MouseEvent<any>) => {
		if (isExpandable) {
			handleToggle();
		}
		onClick?.(event);
	};

	return (
		<div className="w-full">
			<Component
				type={Component === "button" ? "button" : undefined}
				onClick={handleClick}
				disabled={isDisabled}
				aria-expanded={isExpandable ? isExpanded : undefined}
				{...props}
				className={cn(
					"group w-full text-start cursor-pointer flex flex-row items-center gap-2",
					"px-2 py-1.5 text-neutral-700",
					"transition-all duration-200",
					"bg-transparent hover:bg-black/5",
					(isFunction(isActive) ? isActive() : isActive) &&
						"bg-black/5 text-primary",
					isDisabled &&
						"pointer-events-none cursor-not-allowed opacity-50",
				)}
			>
				<Icon className="size-4.5" />
				<span className="text-sm font-medium">{label}</span>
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
			<div className="overflow-hidden">{children}</div>
		</div>
	);
}
