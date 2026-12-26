import { cn } from "#utils/cn.js";
import {
	FormInput,
	useFormValue,
	useStoreState,
	type FormInputProps,
} from "@ariakit/react";
import { forwardRef, useEffect, type ChangeEvent } from "react";
import {
	FieldLayout,
	splitFieldProps,
	useField,
	type FieldPropsOf,
	type WithFieldOptions,
} from "./field";
import { controlStyles } from "./styles";

type TextInputType = "text" | "email" | "tel" | "url" | "password" | "search";

interface BaseInputProps extends WithFieldOptions<
	Omit<FormInputProps, "type" | "value" | "defaultValue" | "checked">
> {
	type?: TextInputType | "number" | "date";
}

const BaseInput = forwardRef<HTMLInputElement, BaseInputProps>(
	(
		{ store, name, required, disabled, type = "text", className, ...props },
		ref,
	) => {
		const field = useField({ store, name, required, disabled }, "Input");
		const value = useFormValue(field.store, field.name) ?? "";

		// Number and date inputs report "" for incomplete text, so resetting
		// the form doesn't change their value and the text would stay visible.
		const isTouched = useStoreState(field.store, () =>
			field.store.getFieldTouched(field.name),
		);
		useEffect(() => {
			if (isTouched) return;
			const { items } = field.store.getState();
			for (const { type, name, element } of items) {
				if (type !== "field" || name !== field.name) continue;
				if (!(element instanceof HTMLInputElement)) continue;
				if (element.validity.badInput) element.value = "";
			}
		}, [isTouched, field.store, field.name]);

		return (
			<FormInput
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				required={field.required}
				disabled={field.disabled}
				type={type}
				value={value}
				className={cn(controlStyles, className)}
			/>
		);
	},
);
BaseInput.displayName = "BaseInput";

export interface InputProps extends Omit<BaseInputProps, "type"> {
	type?: TextInputType;
}

/** Text input. The form value is a `string`. */
const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
	<BaseInput {...props} ref={ref} />
));
Input.displayName = "Input";

export type NumberInputProps = Omit<BaseInputProps, "type">;

/**
 * Number input. The form value is a `number`, or `null` when it's empty.
 * Decimals are accepted by default. Set `step` to restrict them.
 */
const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
	({ store, name, onChange, ...props }, ref) => {
		const field = useField({ store, name }, "NumberInput");

		const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
			onChange?.(event);
			if (event.defaultPrevented) return;
			// Prevents FormInput from storing the value as a string.
			event.preventDefault();
			const { valueAsNumber } = event.target;
			field.store.setValue(
				field.name,
				Number.isNaN(valueAsNumber) ? null : valueAsNumber,
			);
		};

		return (
			<BaseInput
				step="any"
				inputMode="decimal"
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				type="number"
				onChange={handleChange}
			/>
		);
	},
);
NumberInput.displayName = "NumberInput";

export type DateInputProps = Omit<BaseInputProps, "type">;

/** Date input. The form value is a `YYYY-MM-DD` string, or `""` when empty. */
const DateInput = forwardRef<HTMLInputElement, DateInputProps>((props, ref) => (
	<BaseInput {...props} ref={ref} type="date" />
));
DateInput.displayName = "DateInput";

export type TextFieldProps = FieldPropsOf<InputProps>;

/** `Input` with a label, description and error. */
const TextField = forwardRef<HTMLInputElement, TextFieldProps>((props, ref) => {
	const [fieldProps, inputProps] = splitFieldProps(props);
	return (
		<FieldLayout {...fieldProps}>
			<Input {...inputProps} ref={ref} />
		</FieldLayout>
	);
});
TextField.displayName = "TextField";

export type NumberFieldProps = FieldPropsOf<NumberInputProps>;

/** `NumberInput` with a label, description and error. */
const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(
	(props, ref) => {
		const [fieldProps, inputProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps}>
				<NumberInput {...inputProps} ref={ref} />
			</FieldLayout>
		);
	},
);
NumberField.displayName = "NumberField";

export type DateFieldProps = FieldPropsOf<DateInputProps>;

/** `DateInput` with a label, description and error. */
const DateField = forwardRef<HTMLInputElement, DateFieldProps>((props, ref) => {
	const [fieldProps, inputProps] = splitFieldProps(props);
	return (
		<FieldLayout {...fieldProps}>
			<DateInput {...inputProps} ref={ref} />
		</FieldLayout>
	);
});
DateField.displayName = "DateField";

export { DateField, DateInput, Input, NumberField, NumberInput, TextField };
