import { cn } from "#utils/cn.js";
import { FormInput, useFormValue } from "@ariakit/react";
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import {
	FieldLayout,
	splitFieldProps,
	useField,
	type FieldPropsOf,
	type WithFieldOptions,
} from "./field";
import { controlStyles } from "./styles";

export type TextareaProps = WithFieldOptions<
	Omit<ComponentPropsWithoutRef<"textarea">, "value" | "defaultValue">
>;

/** Multiline text input. The form value is a `string`. */
const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	(
		{ store, name, required, disabled, className, rows = 4, ...props },
		ref,
	) => {
		const field = useField({ store, name, required, disabled }, "Textarea");
		const value = useFormValue(field.store, field.name) ?? "";
		return (
			<FormInput
				store={field.store}
				name={field.name}
				required={field.required}
				disabled={field.disabled}
				value={value}
				className={cn(controlStyles, "h-auto", className)}
				render={<textarea {...props} ref={ref} rows={rows} />}
			/>
		);
	},
);
Textarea.displayName = "Textarea";

export type TextareaFieldProps = FieldPropsOf<TextareaProps>;

/** `Textarea` with a label, description and error. */
const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
	(props, ref) => {
		const [fieldProps, textareaProps] = splitFieldProps(props);
		return (
			<FieldLayout {...fieldProps}>
				<Textarea {...textareaProps} ref={ref} />
			</FieldLayout>
		);
	},
);
TextareaField.displayName = "TextareaField";

export { Textarea, TextareaField };
