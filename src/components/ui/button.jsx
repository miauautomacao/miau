import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-2 border-ink bg-sun text-ink shadow-hard hover:-translate-y-0.5",
        brand: "border-2 border-ink bg-brand text-white shadow-hard hover:-translate-y-0.5",
        outline: "border-2 border-ink bg-white text-ink hover:bg-ink hover:text-white",
        ghost: "text-ink hover:bg-gray-100",
        destructive: "border-2 border-ink bg-red-600 text-white shadow-hard hover:-translate-y-0.5",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
