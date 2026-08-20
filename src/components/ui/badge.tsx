import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-badge border px-2 py-0.5 text-[10.5px] font-semibold tracking-wide",
  {
    variants: {
      variant: {
        neutral: "border-line bg-surface-3 text-ink-muted",
        emerald: "border-accent/30 bg-accent/12 text-accent",
        amber: "border-warning/30 bg-warning/12 text-warning",
        red: "border-negative/30 bg-negative/12 text-negative",
        blue: "border-announcement/30 bg-announcement/12 text-announcement",
        purple: "border-[#b18cf5]/30 bg-[#b18cf5]/12 text-[#c9b3fa]",
        outline: "border-line bg-transparent text-ink-faint",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
