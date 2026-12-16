import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export function Card({ className, ...props }:ComponentProps<"section">) {
  return <section className={cn("min-w-0 rounded-xl border border-[#e1e8eb] bg-white p-5 shadow-[0_1px_2px_#12263406]",className)} {...props}/>;
}
