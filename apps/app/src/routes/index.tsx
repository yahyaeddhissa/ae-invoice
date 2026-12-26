import { useUsersCollection } from "#/features/users";
import { useLiveQuery } from "@tanstack/react-db";
import { createFileRoute, Navigate } from "@tanstack/react-router";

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

	return (
		<div className="p-8">
			{users.map((user) => (
				<div key={user.id}>Continue as {user.firstName}</div>
			))}
		</div>
	);
}
