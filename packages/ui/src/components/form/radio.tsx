import { cn } from "#utils/cn.js";
import { FormRadio, type FormRadioProps } from "@ariakit/react";
import { forwardRef } from "react";
import {
	FieldLayout,
	useField,
	type BaseFieldProps,
	type WithFieldOptions,
} from "./field";
import type { FieldOption } from "./options";
import { optionLabelStyles, optionStyles } from "./styles";

export type RadioProps = WithFieldOptions<
	Omit<FormRadioProps, "checked" | "defaultChecked">
>;

/**
 * Radio button, with its children as the label.
 * @example
 * <Field name={form.names.type} role="radiogroup">
 *   <FieldLabel>Type</FieldLabel>
 *   <Radio value="COMPANY">Company</Radio>
 *   <Radio value="INDIVIDUAL">Individual</Radio>
 * </Field>
 */
const Radio = forwardRef<HTMLInputElement, RadioProps>(
	(
		{ store, name, required, disabled, className, children, ...props },
		ref,
	) => {
		const field = useField({ store, name, required, disabled }, "Radio");

		const radio = (
			<FormRadio
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				required={field.required}
				disabled={field.disabled}
				className={cn(optionStyles, "rounded-full", className)}
			/>
		);

		if (children == null) return radio;
		return (
			<label className={optionLabelStyles}>
				{radio}
				<span>{children}</span>
			</label>
		);
	},
);
Radio.displayName = "Radio";

export interface RadioGroupFieldProps extends BaseFieldProps {
	options: readonly FieldOption[];
}

/** Group of radio buttons. The form value is the selected option value. */
function RadioGroupField({ options, ...props }: RadioGroupFieldProps) {
	return (
		<FieldLayout {...props} role="radiogroup">
			{options.map((option) => (
				<Radio
					key={option.value}
					value={option.value}
					disabled={props.disabled || option.disabled}
				>
					{option.label}
				</Radio>
			))}
		</FieldLayout>
	);
}

export { Radio, RadioGroupField };
