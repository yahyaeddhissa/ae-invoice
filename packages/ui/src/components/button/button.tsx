import {
    Button as AriakitButton,
    type ButtonProps as AriakitButtonProps,
} from "@ariakit/react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cloneElement, forwardRef, isValidElement } from "react";
import { cn } from "#utils/cn.js";

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-slate-950 data-[focus-visible]:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
    {
        variants: {
            variant: {
                primary: "bg-slate-900 text-slate-50 hover:bg-slate-900/90 shadow-sm",
                destructive: "bg-red-600 text-white hover:bg-red-600/90 shadow-sm",
                outline:
                    "border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900",
                secondary:
                    "bg-slate-100 text-slate-900 hover:bg-slate-100/80",
                ghost: "hover:bg-slate-100 hover:text-slate-900",
                link: "text-slate-900 underline-offset-4 hover:underline",
            },
            size: {
                sm: "h-8 rounded-md px-3 text-xs",
                md: "h-10 px-4 py-2",
                lg: "h-11 rounded-md px-8 text-base",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "md",
        },
    }
);

export interface ButtonProps
    extends AriakitButtonProps,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = "primary",
            size = "md",
            asChild = false,
            render,
            isLoading = false,
            leftIcon,
            rightIcon,
            disabled,
            children,
            ...props
        },
        ref
    ) => {
        let resolvedRender = render;
        let resolvedChildren = children;

        if (asChild && isValidElement(children)) {
            const childElement = children as React.ReactElement<{
                children?: React.ReactNode;
            }>;
            resolvedChildren = childElement.props.children;
            resolvedRender = cloneElement(childElement, {
                children: undefined,
            });
        }

        return (
            <AriakitButton
                ref={ref}
                render={resolvedRender}
                disabled={disabled || isLoading}
                aria-busy={isLoading}
                className={cn(buttonVariants({ variant, size, className }))}
                {...props}
            >
                {isLoading ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                    leftIcon
                )}
                {resolvedChildren}
                {!isLoading && rightIcon}
            </AriakitButton>
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants };
