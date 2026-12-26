import { cn } from "#utils/cn.js";
import {
	FormDescription,
	FormError,
	FormGroup,
	FormGroupLabel,
	FormLabel,
	FormRadioGroup,
	useFormContext,
	type FormControlProps,
	type FormDescriptionProps,
	type FormErrorProps,
	type FormLabelProps,
	type FormStore,
} from "@ariakit/react";
import {
	createContext,
	forwardRef,
	useContext,
	useMemo,
	type ComponentPropsWithoutRef,
	type ReactNode,
} from "react";

export interface FieldOptions {
	/** Form store. Defaults to the store of the closest `Form`. */
	store?: FormStore;
	/** Field name, e.g. `form.names.email`. Defaults to the `Field` name. */
	name?: FormControlProps["name"];
	required?: boolean;
	disabled?: boolean;
}

/** Makes `name` optional so that controls can inherit it from `Field`. */
export type WithFieldOptions<P> = Omit<P, keyof FieldOptions> & FieldOptions;

type FieldRole = "group" | "radiogroup";

interface FieldContextValue extends FieldOptions {
	role?: FieldRole;
}

const FieldContext = createContext<FieldContextValue>({});

/** Resolves field options from props, then `Field`, then the closest `Form`. */
export function useField(options: FieldOptions, component: string) {
	const field = useContext(FieldContext);
	const form = useFormContext();
	const store = options.store ?? field.store ?? form;
	const name = options.name ?? field.name;

	if (!store) {
		throw new Error(
			`${component} must be rendered inside a Form or receive a "store" prop.`,
		);
	}
	if (name == null) {
		throw new Error(
			`${component} must be rendered inside a Field or receive a "name" prop.`,
		);
	}

	const disabled = options.disabled ?? field.disabled ?? false;

	return {
		store,
		name: String(name),
		// Browsers report disabled required inputs as invalid, but with an
		// empty message that would replace the error of a group.
		required: !disabled && (options.required ?? field.required ?? false),
		disabled,
		role: field.role,
	};
}

export interface FieldProps
	extends
		Omit<ComponentPropsWithoutRef<"div">, "role">,
		Omit<FieldOptions, "name"> {
	name: NonNullable<FieldOptions["name"]>;
	/** Set this when the field contains several checkboxes or radios. */
	role?: FieldRole;
}

/**
 * Lays out a field and shares its name and state with the parts inside it.
 * @example
 * <Field name={form.names.email} required>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input type="email" />
 *   <FieldDescription>Used on your invoices.</FieldDescription>
 *   <FieldError />
 * </Field>
 */
const Field = forwardRef<HTMLDivElement, FieldProps>(
	({ store, name, required, disabled, role, className, ...props }, ref) => {
		const fieldName = String(name);
		const context = useMemo(
			() => ({ store, name: fieldName, required, disabled, role }),
			[store, fieldName, required, disabled, role],
		);
		const sharedProps = {
			...props,
			ref,
			className: cn("flex min-w-0 flex-col gap-1.5", className),
		};

		return (
			<FieldContext.Provider value={context}>
				{role === "radiogroup" ? (
					<FormRadioGroup
						aria-required={required || undefined}
						{...sharedProps}
					/>
				) : role === "group" ? (
					<FormGroup {...sharedProps} />
				) : (
					<div {...sharedProps} />
				)}
			</FieldContext.Provider>
		);
	},
);
Field.displayName = "Field";

export function RequiredMark() {
	return (
		<span aria-hidden="true" className="ml-0.5 text-red-600">
			*
		</span>
	);
}

export type FieldLabelProps = WithFieldOptions<FormLabelProps>;

const FieldLabel = forwardRef<HTMLLabelElement, FieldLabelProps>(
	(
		{ store, name, required, disabled, className, children, ...props },
		ref,
	) => {
		const field = useField(
			{ store, name, required, disabled },
			"FieldLabel",
		);
		const sharedProps = {
			...props,
			className: cn(
				"w-fit text-sm font-medium text-slate-900",
				field.disabled && "opacity-50",
				className,
			),
			children: (
				<>
					{children}
					{field.required && <RequiredMark />}
				</>
			),
		};

		// A regular label would point to the first option of the group.
		if (field.role) {
			return (
				<FormGroupLabel
					{...(sharedProps as ComponentPropsWithoutRef<"div">)}
					ref={ref as React.Ref<HTMLDivElement>}
				/>
			);
		}
		return (
			<FormLabel
				{...sharedProps}
				ref={ref}
				store={field.store}
				name={field.name}
			/>
		);
	},
);
FieldLabel.displayName = "FieldLabel";

export type FieldDescriptionProps = Omit<
	FormDescriptionProps,
	"store" | "name"
> &
	Pick<FieldOptions, "store" | "name">;

const FieldDescription = forwardRef<HTMLDivElement, FieldDescriptionProps>(
	({ store, name, className, ...props }, ref) => {
		const field = useField({ store, name }, "FieldDescription");
		return (
			<FormDescription
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				className={cn("text-sm text-slate-500", className)}
			/>
		);
	},
);
FieldDescription.displayName = "FieldDescription";

export type FieldErrorProps = Omit<FormErrorProps, "store" | "name"> &
	Pick<FieldOptions, "store" | "name">;

/** Shows the field error from the form store once the field is touched. */
const FieldError = forwardRef<HTMLDivElement, FieldErrorProps>(
	({ store, name, className, ...props }, ref) => {
		const field = useField({ store, name }, "FieldError");
		return (
			<FormError
				{...props}
				ref={ref}
				store={field.store}
				name={field.name}
				className={cn("text-sm text-red-600 empty:hidden", className)}
			/>
		);
	},
);
FieldError.displayName = "FieldError";

/** Props shared by the all-in-one fields, such as `TextField`. */
export interface BaseFieldProps extends Omit<FieldOptions, "name"> {
	name: NonNullable<FieldOptions["name"]>;
	label: ReactNode;
	description?: ReactNode;
	/** Applied to the field wrapper. Use `Field` to style individual parts. */
	className?: string;
}

/** Props of an all-in-one field built around a control with props `P`. */
export type FieldPropsOf<P> = Omit<P, keyof BaseFieldProps> & BaseFieldProps;

export function splitFieldProps<P extends BaseFieldProps>({
	store,
	name,
	required,
	disabled,
	label,
	description,
	className,
	...controlProps
}: P) {
	return [
		{ store, name, required, disabled, label, description, className },
		controlProps,
	] as const;
}

interface FieldLayoutProps extends BaseFieldProps {
	role?: FieldRole;
	/** Set to `false` when the control renders the label itself. */
	showLabel?: boolean;
	children: ReactNode;
}

export function FieldLayout({
	label,
	description,
	showLabel = true,
	children,
	...props
}: FieldLayoutProps) {
	return (
		<Field {...props}>
			{showLabel && <FieldLabel>{label}</FieldLabel>}
			{children}
			{description != null && (
				<FieldDescription>{description}</FieldDescription>
			)}
			<FieldError />
		</Field>
	);
}

export { Field, FieldDescription, FieldError, FieldLabel };
