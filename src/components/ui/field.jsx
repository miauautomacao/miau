import { cn } from "../../lib/utils";

export const fieldClass =
  "flex h-10 w-full rounded-xl border-2 border-ink bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand";

export function Label({ className, ...props }) {
  return <label className={cn("flex flex-col gap-1.5 text-sm font-semibold text-gray-600", className)} {...props} />;
}

export function Input({ className, ...props }) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className,
      )}
      {...props}
    />
  );
}
