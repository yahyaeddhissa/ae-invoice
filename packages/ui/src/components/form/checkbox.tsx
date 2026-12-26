import { cn } from "#utils/cn.js";
import {
	FormCheckbox,
	useFormValue,
	type FormCheckboxProps,
} from "@ariakit/react";
import { forwardRef } from "react";
import {
	FieldLayout,
	RequiredMark,
	splitFieldProps,
	useField,
	type BaseFieldProps,
	type FieldPropsOf,
	type WithFieldOptions,
} from "./field";
import type { FieldOption } from "./options";
import { optionLabelStyles, optionStyles } from "./styles";

export type CheckboxProps = WithFieldOptions<
	Omit<FormCheckboxProps, "checked" | "defaultChecked">
>;

/**
 * Checkbox, with its children as the label. The form value is a `boolean`. If
 * the form value is an array, pass a `value` to add or remove from it.
 * @example
 * <Checkbox name={form.names.isActive}>Active</Checkbox>
 */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
	(
		{ store, name, required, disabled, className, children, ...props },
		ref,
	) => {
		const field = useField({ store, name, required, disabled }, "Checkbox");
		const formValue = useFormValue(field.store, field.name);
		// A required group only needs one checked option, not all of them.
		const hasSelection = Array.isArray(formValue) && formValue.length > 0;

		const checkbox = (
			<FormCheckbox
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				// Without a value, Ariakit would keep the last checked state
				// when the form is reset.
				checked={formValue == null ? false : undefined}
				required={field.required && !hasSelection}
				disabled={field.disabled}
				className={cn(optionStyles, className)}
			/>
		);

		if (children == null) return checkbox;
		return (
			<label className={optionLabelStyles}>
				{checkbox}
				<span>{children}</span>
			</label>
		);
	},
);
Checkbox.displayName = "Checkbox";

export type SwitchProps = Omit<CheckboxProps, "value">;

/** On/off switch, with its children as the label. The value is a `boolean`. */
const Switch = forwardRef<HTMLInputElement, SwitchProps>(
	({ className, ...props }, ref) => (
		<Checkbox
			{...props}
			ref={ref}
			role="switch"
			className={cn(
				"inline-flex h-5 w-9 cursor-pointer appearance-none items-center rounded-full bg-slate-400 p-0.5 transition-colors checked:bg-slate-900",
				"before:size-4 before:rounded-full before:bg-white before:shadow-sm before:transition-transform checked:before:translate-x-4",
				className,
			)}
		/>
	),
);
Switch.displayName = "Switch";

export type CheckboxFieldProps = FieldPropsOf<
	Omit<CheckboxProps, "value" | "children">
>;

/** Single `Checkbox` with a label, description and error. */
const CheckboxField = forwardRef<HTMLInputElement, CheckboxFieldProps>(
	(props, ref) => {
		const [fieldProps, checkboxProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps} showLabel={false}>
				<Checkbox {...checkboxProps} ref={ref}>
					{fieldProps.label}
					{fieldProps.required && <RequiredMark />}
				</Checkbox>
			</FieldLayout>
		);
	},
);
CheckboxField.displayName = "CheckboxField";

export type SwitchFieldProps = FieldPropsOf<Omit<SwitchProps, "children">>;

/** `Switch` with a label, description and error. */
const SwitchField = forwardRef<HTMLInputElement, SwitchFieldProps>(
	(props, ref) => {
		const [fieldProps, switchProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps} showLabel={false}>
				<Switch {...switchProps} ref={ref}>
					{fieldProps.label}
					{fieldProps.required && <RequiredMark />}
				</Switch>
			</FieldLayout>
		);
	},
);
SwitchField.displayName = "SwitchField";

export interface CheckboxGroupFieldProps extends BaseFieldProps {
	options: readonly FieldOption[];
}

/** Group of checkboxes. The form value is an array of option values. */
function CheckboxGroupField({ options, ...props }: CheckboxGroupFieldProps) {
	return (
		<FieldLayout {...props} role="group">
			{options.map((option) => (
				<Checkbox
					key={option.value}
					value={option.value}
					disabled={props.disabled || option.disabled}
				>
					{option.label}
				</Checkbox>
			))}
		</FieldLayout>
	);
}

export { Checkbox, CheckboxField, CheckboxGroupField, Switch, SwitchField };
