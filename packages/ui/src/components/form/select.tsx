import { cn } from "#utils/cn.js";
import {
	ComboboxInput,
	ComboboxItem,
	ComboboxItemCheck,
	ComboboxList,
	ComboboxPopover,
	ComboboxSelect,
	FormControl,
	useComboboxStore,
	useFormValue,
	useStoreState,
	type ComboboxSelectProps,
} from "@ariakit/react";
import { ChevronDown } from "lucide-react";
import { forwardRef } from "react";
import {
	FieldLayout,
	splitFieldProps,
	useField,
	type FieldPropsOf,
	type WithFieldOptions,
} from "./field";
import type { FieldOption } from "./options";
import { controlStyles } from "./styles";

export type SelectProps = WithFieldOptions<
	Omit<ComboboxSelectProps, "children" | "value" | "defaultValue" | "render">
> & {
	options: readonly FieldOption[];
	/** Shown when nothing is selected. */
	placeholder?: string;
};

export type ComboboxProps = SelectProps & {
	searchPlaceholder?: string;
	/** Shown when no option matches the search. */
	emptyMessage?: string;
};

type SelectControlProps = ComboboxProps & { isSearchable: boolean };

/** Ignores case and accents, so that "fes" matches "Fès". */
function normalize(text: string) {
	return text
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.trim();
}

const SelectControl = forwardRef<HTMLButtonElement, SelectControlProps>(
	(
		{
			store,
			name,
			required,
			disabled,
			options,
			placeholder = "Sélectionner…",
			searchPlaceholder = "Rechercher…",
			emptyMessage = "Aucun résultat",
			isSearchable,
			className,
			...props
		},
		ref,
	) => {
		const field = useField(
			{ store, name, required, disabled },
			isSearchable ? "Combobox" : "Select",
		);
		const form = field.store;
		const value: string | string[] = useFormValue(form, field.name) ?? "";
		const labelId = useStoreState(
			form,
			(state) =>
				state.items.find(
					(item) => item.type === "label" && item.name === field.name,
				)?.id,
		);

		const combobox = useComboboxStore({
			selectedValue: value,
			setSelectedValue: (nextValue: string | string[]) =>
				form.setValue(field.name, nextValue),
			resetValueOnHide: true,
			setOpen: (isOpen) => {
				if (!isOpen) form.setFieldTouched(field.name, true);
			},
		});
		const search = normalize(useStoreState(combobox, "inputValue"));
		const visibleOptions = search
			? options.filter((option) =>
					normalize(option.label).includes(search),
				)
			: options;

		const selectedLabel = options
			.filter((option) =>
				Array.isArray(value)
					? value.includes(option.value)
					: value === option.value,
			)
			.map((option) => option.label)
			.join(", ");

		const items = visibleOptions.map((option) => (
			<ComboboxItem
				key={option.value}
				value={option.value}
				disabled={option.disabled}
				className="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-slate-900 outline-none aria-disabled:opacity-50 data-[active-item]:bg-slate-100"
			>
				<ComboboxItemCheck />
				{option.label}
			</ComboboxItem>
		));

		return (
			<>
				<FormControl
					store={form}
					name={field.name}
					// Opening the popover moves focus away from the button, but
					// the user hasn't left the field yet.
					touchOnBlur={() => !combobox.getState().open}
					render={
						<ComboboxSelect
							aria-required={field.required || undefined}
							{...props}
							ref={ref}
							store={combobox}
							required={field.required}
							disabled={field.disabled}
							className={cn(
								controlStyles,
								"flex items-center justify-between gap-2 text-left",
								className,
							)}
						>
							<span
								className={cn(
									"truncate",
									!selectedLabel && "text-slate-500",
								)}
							>
								{selectedLabel || placeholder}
							</span>
							<ChevronDown
								aria-hidden="true"
								className="size-4 shrink-0 text-slate-500"
							/>
						</ComboboxSelect>
					}
				/>
				<ComboboxPopover
					store={combobox}
					// Also keeps the search input outside of the form element,
					// so that pressing Enter never submits the form.
					portal
					sameWidth
					gutter={4}
					aria-labelledby={labelId}
					className="z-50 flex max-h-[min(var(--popover-available-height,18rem),18rem)] flex-col overflow-auto overscroll-contain rounded-md border border-slate-200 bg-white p-1 shadow-lg outline-none"
				>
					{isSearchable ? (
						<>
							<ComboboxInput
								autoSelect
								aria-label={searchPlaceholder}
								placeholder={searchPlaceholder}
								className="sticky top-0 z-10 mb-1 h-9 w-full shrink-0 rounded-sm border border-slate-200 bg-white px-2 text-sm text-slate-900 outline-none placeholder:text-slate-500"
							/>
							<ComboboxList aria-labelledby={labelId}>
								{items}
							</ComboboxList>
							{items.length === 0 && (
								<div
									role="status"
									className="px-2 py-1.5 text-sm text-slate-500"
								>
									{emptyMessage}
								</div>
							)}
						</>
					) : (
						items
					)}
				</ComboboxPopover>
			</>
		);
	},
);
SelectControl.displayName = "SelectControl";

/**
 * Select with a custom popover. The form value is an option value, or an array
 * of option values, in which case several options can be selected.
 */
const Select = forwardRef<HTMLButtonElement, SelectProps>((props, ref) => (
	<SelectControl {...props} ref={ref} isSearchable={false} />
));
Select.displayName = "Select";

/** `Select` with a search input. Prefer it for long lists of options. */
const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>((props, ref) => (
	<SelectControl {...props} ref={ref} isSearchable />
));
Combobox.displayName = "Combobox";

export type SelectFieldProps = FieldPropsOf<SelectProps>;

/** `Select` with a label, description and error. */
const SelectField = forwardRef<HTMLButtonElement, SelectFieldProps>(
	(props, ref) => {
		const [fieldProps, selectProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps}>
				<Select {...selectProps} ref={ref} />
			</FieldLayout>
		);
	},
);
SelectField.displayName = "SelectField";

export type ComboboxFieldProps = FieldPropsOf<ComboboxProps>;

/** `Combobox` with a label, description and error. */
const ComboboxField = forwardRef<HTMLButtonElement, ComboboxFieldProps>(
	(props, ref) => {
		const [fieldProps, comboboxProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps}>
				<Combobox {...comboboxProps} ref={ref} />
			</FieldLayout>
		);
	},
);
ComboboxField.displayName = "ComboboxField";

export { Combobox, ComboboxField, Select, SelectField };
