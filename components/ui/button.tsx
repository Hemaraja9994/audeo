import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// shadcn/ui Button, re-tokened for the audiogram palette.
// Main button = aubergine with yellow text (yellow with dark text in dark mode).
// Red and blue are kept for the audiogram ears only.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-brand text-brand-ink shadow-sm hover:bg-brand-dark focus-visible:ring-focus",
        outline: "border-2 border-ink bg-background text-ink hover:bg-brand-tint focus-visible:ring-focus",
        secondary: "bg-gold text-gold-ink shadow-sm hover:bg-gold-dark focus-visible:ring-focus",
        ghost: "text-ink hover:bg-muted focus-visible:ring-focus",
        link: "text-left-ink underline underline-offset-4 focus-visible:ring-focus",
      },
      size: {
        default: "h-12 px-5",
        sm: "h-9 px-3",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
