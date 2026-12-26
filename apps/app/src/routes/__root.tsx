import { Outlet, createRootRoute } from "@tanstack/react-router";
import { Fragment } from "react";
import { HomeIcon } from "lucide-react";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import "../styles.css";
import { DbProvider } from "@tanstack/react-db";
import { getDbClient } from "#/utils/get-db-client";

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
			<DbProvider client={getDbClient()}>
				<Outlet />
			</DbProvider>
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
