import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn("h-9 rounded-md border border-input bg-card px-3 text-sm capitalize disabled:opacity-50", className)}
      {...props}
    />
  ),
);
Select.displayName = "Select";
