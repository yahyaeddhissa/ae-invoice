export const Card = ({ children }: { children: React.ReactNode }) => {
	return (
		<div className="rounded-xl border border-neutral-300 bg-white shadow-lg">
			{children}
		</div>
	);
};
