import { getRouteApi } from "@tanstack/react-router";

const appRoute = getRouteApi("/app");

/** Only works inside `/app`, which loads the profile before rendering. */
export function useProfile() {
	return appRoute.useLoaderData().profile;
}
