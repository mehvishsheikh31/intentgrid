import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, Clock, Info, XCircle, type LucideIcon } from "lucide-react";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium [&_svg]:size-3",
  {
    variants: {
      variant: {
        neutral: "border-border bg-secondary text-secondary-foreground",
        info: "border-primary/30 bg-primary/10 text-primary",
        danger: "border-danger/30 bg-danger-soft text-danger-foreground",
        warning: "border-warning/30 bg-warning-soft text-warning-foreground",
        success: "border-success/30 bg-success-soft text-success-foreground",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

// Colour is never the only signal: every badge also has an icon and text.
const defaultIcons: Record<string, LucideIcon | null> = {
  neutral: null,
  info: Info,
  danger: AlertTriangle,
  warning: Clock,
  success: CheckCircle2,
};

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: LucideIcon | null;
}

export function Badge({ className, variant, icon, children, ...props }: BadgeProps) {
  const Icon = icon === undefined ? defaultIcons[variant ?? "neutral"] : icon;
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export { XCircle as FailedIcon };
