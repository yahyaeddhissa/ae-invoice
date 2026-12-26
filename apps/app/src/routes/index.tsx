import { useUsersCollection } from "#/features/users";
import { useLiveQuery } from "@tanstack/react-db";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	const usersCollection = useUsersCollection();

	const {
		data: users,
		isLoading,
		isLoadingError,
	} = useLiveQuery({
		query: (q) => q.from({ user: usersCollection }),
	});

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (isLoadingError || !users) {
		return <div>Error loading users.</div>;
	}

	if (users.length === 0) {
		return <Navigate to="/onboarding" />;
	}

	if (users.length === 1) {
		return <Navigate to="/app" />;
	}

	return (
		<div className="p-8">
			{users.map((user) => (
				<div key={user.id}>
					<Link to="/app">Continue as {user.firstName}</Link>
				</div>
			))}
		</div>
	);
}
