import * as React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-[28px] border border-tea-900/[0.07] bg-white shadow-card", className)}
      {...props}
    />
  ),
);
Card.displayName = "Card";
