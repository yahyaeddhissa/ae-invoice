import { DbProvider } from "@tanstack/react-db";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { HomeIcon } from "lucide-react";
import { Fragment } from "react";

import { getDbClient } from "#/utils/get-db-client";
import { getQueryClient } from "#/utils/get-query-client";

import "../styles.css";

export const Route = createRootRoute({
	component: RootComponent,
	staticData: {
		pageMeta: {
			icon: HomeIcon,
			title: "AE-Invoice",
		},
	},
});

function RootComponent() {
	return (
		<Fragment>
			<QueryClientProvider client={getQueryClient()}>
				<DbProvider client={getDbClient()}>
					<Outlet />
				</DbProvider>
			</QueryClientProvider>
			<TanStackDevtools
				config={{
					position: "bottom-right",
				}}
				plugins={[
					{
						name: "TanStack Router",
						render: <TanStackRouterDevtoolsPanel />,
					},
				]}
			/>
		</Fragment>
	);
}
