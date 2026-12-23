import { cn } from "@ae-invoice/ui";
import { Link, useMatches } from "@tanstack/react-router";
import { isUndefined } from "es-toolkit";
import { ChevronRightIcon } from "lucide-react";
import { useMemo } from "react";

export const AppBreadcrumbs = () => {
	const matches = useMatches();

	const breadcrumbItems = useMemo(() => {
		return matches
			.filter((match) => !!match.staticData?.pageMeta)
			.map(({ pathname, staticData, loaderData, id }) => {
				const title =
					(loaderData as any)?.pageMeta?.title ||
					staticData.pageMeta.title;

				return {
					id,
					href: pathname,
					label: title,
					icon: staticData.pageMeta.icon,
				};
			})
			.filter((item) => !isUndefined(item));
	}, [matches]);

	return (
		<nav className="flex items-center gap-6 text-sm">
			<div className="flex items-center gap-2">
				{breadcrumbItems.map((item, index) => (
					<div key={item.id} className="flex items-center gap-2">
						<Link
							to={item.href}
							className={cn(
								"flex items-center gap-1 text-neutral-800 hover:underline",
								{
									"pointer-events-none text-neutral-500":
										index === breadcrumbItems.length - 1,
								},
							)}
						>
							{item.icon && (
								<item.icon className="inline-block size-3.5" />
							)}
							<div>{item.label}</div>
						</Link>
						{index < breadcrumbItems.length - 1 && (
							<ChevronRightIcon className="size-4 text-neutral-400" />
						)}
					</div>
				))}
			</div>
		</nav>
	);
};

AppBreadcrumbs.displayName = "AppBreadcrumbs";
