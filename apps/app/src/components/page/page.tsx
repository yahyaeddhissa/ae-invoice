import type { ReactNode } from "react";

export const Page = ({ children }: { children: ReactNode }) => {
	return (
		<div className="relative flex w-full max-w-full flex-col">
			{children}
		</div>
	);
};
