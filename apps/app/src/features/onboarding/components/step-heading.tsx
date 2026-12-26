import { useEffect, useRef } from "react";

interface StepHeadingProps {
	title: string;
	description: string;
}

/** Takes focus on mount so that screen readers announce the new step. */
export function StepHeading({ title, description }: StepHeadingProps) {
	const ref = useRef<HTMLHeadingElement>(null);

	useEffect(() => ref.current?.focus(), []);

	return (
		<div className="flex flex-col gap-2">
			<h1
				ref={ref}
				tabIndex={-1}
				className="text-2xl font-semibold text-slate-900 outline-none"
			>
				{title}
			</h1>
			<p className="text-sm text-slate-500">{description}</p>
		</div>
	);
}
