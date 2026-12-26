import { Button, type ButtonProps } from "#components/button/button.js";
import { cn } from "#utils/cn.js";
import {
	Form as AriakitForm,
	useFormContext,
	useStoreState,
	type FormProps as AriakitFormProps,
	type FormStore,
} from "@ariakit/react";
import { forwardRef } from "react";

export type FormProps = AriakitFormProps;

/**
 * Ariakit `Form` with default spacing. All Ariakit props are supported.
 * @example
 * const form = useFormStore({ defaultValues: { email: "" } });
 * useFormSubmit(form, (state) => save(state.values));
 *
 * <Form store={form}>
 *   <TextField name={form.names.email} label="Email" type="email" required />
 *   <SubmitButton>Save</SubmitButton>
 * </Form>
 */
const Form = forwardRef<HTMLFormElement, FormProps>(
	({ className, ...props }, ref) => (
		<AriakitForm
			{...props}
			ref={ref}
			className={cn("flex flex-col gap-4", className)}
		/>
	),
);
Form.displayName = "Form";

export interface FormButtonProps extends Omit<ButtonProps, "type"> {
	/** Form store. Defaults to the store of the closest `Form`. */
	store?: FormStore;
}

function useIsSubmitting(store: FormStore | undefined, component: string) {
	const context = useFormContext();
	const form = store ?? context;
	if (!form) {
		throw new Error(
			`${component} must be rendered inside a Form or receive a "store" prop.`,
		);
	}
	return useStoreState(form, "submitting");
}

/** Submit button that shows a loading state while the form is submitting. */
const SubmitButton = forwardRef<HTMLButtonElement, FormButtonProps>(
	({ store, isLoading = false, ...props }, ref) => {
		const isSubmitting = useIsSubmitting(store, "SubmitButton");
		return (
			<Button
				// Keeps focus on the button while it's disabled.
				accessibleWhenDisabled
				{...props}
				ref={ref}
				type="submit"
				isLoading={isLoading || isSubmitting}
			/>
		);
	},
);
SubmitButton.displayName = "SubmitButton";

/** Button that restores the default values of the form. */
const ResetButton = forwardRef<HTMLButtonElement, FormButtonProps>(
	({ store, variant = "outline", disabled, ...props }, ref) => {
		const isSubmitting = useIsSubmitting(store, "ResetButton");
		return (
			<Button
				{...props}
				ref={ref}
				type="reset"
				variant={variant}
				disabled={disabled || isSubmitting}
			/>
		);
	},
);
ResetButton.displayName = "ResetButton";

export { Form, ResetButton, SubmitButton };
