import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50", {
  variants:{variant:{default:"bg-[#087e72] text-white hover:bg-[#09675e]",outline:"border border-[#dce4e7] bg-white hover:bg-slate-50",ghost:"hover:bg-slate-100",danger:"bg-red-700 text-white hover:bg-red-800"}},
  defaultVariants:{variant:"default"}
});
export function Button({className,variant,type="button",...props}:ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({variant}),className)} {...props}/>;
}
