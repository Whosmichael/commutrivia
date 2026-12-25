import * as React from "react";
import { cn } from "@/lib/utils";

interface TransitLogoProps {
  className?: string;
  compact?: boolean;
}

export function TransitLogo({ className, compact = false }: TransitLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="size-8 shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="9"
          className="fill-primary stroke-border"
          strokeWidth="1.25"
        />
        {/* Amber & Emerald intersecting metro lines */}
        <path
          d="M7 21H14.5L20 11H25"
          stroke="#D97706"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 11H13L18.5 21H25"
          stroke="#38BDF8"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Transfer station rings */}
        <circle cx="8" cy="11" r="2.2" fill="#FFFFFF" />
        <circle cx="8" cy="21" r="2.2" fill="#FFFFFF" />
        <circle cx="24" cy="11" r="2.2" fill="#FFFFFF" />
        <circle cx="24" cy="21" r="2.2" fill="#FFFFFF" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-foreground">
          commutrivia
        </span>
        {!compact && (
          <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
            metro sprint
          </span>
        )}
      </span>
    </span>
  );
}
