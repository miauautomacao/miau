import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold", {
  variants: {
    variant: {
      default: "border-black/10 bg-gray-100 text-ink",
      brand: "border-transparent bg-brand text-white",
      sun: "border-ink/20 bg-sun text-ink",
      outline: "border-ink text-ink",
      destructive: "border-transparent bg-red-600 text-white",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
