import { cn } from "#utils/cn.js";

const focusRing =
	"outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-slate-950 data-[focus-visible]:ring-offset-2 aria-invalid:data-[focus-visible]:ring-red-600";

export const controlStyles = cn(
	"h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors",
	"placeholder:text-slate-500 aria-invalid:border-red-600",
	"disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-50",
	focusRing,
);

export const optionStyles = cn(
	"size-4 shrink-0 accent-slate-900 aria-invalid:accent-red-600 disabled:cursor-not-allowed",
	"aria-invalid:outline aria-invalid:outline-red-600",
	focusRing,
);

export const optionLabelStyles =
	"flex w-fit items-center gap-2 text-sm text-slate-900 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50";
