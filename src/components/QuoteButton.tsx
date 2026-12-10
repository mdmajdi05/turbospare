"use client";

import { ArrowUpRight } from "lucide-react";
import { useAppDispatch } from "@/store/hooks";
import { openQuote } from "@/store";
import type { QuoteContext } from "@/lib/mail";

type Props = {
  context?: QuoteContext;
  label?: string;
  className?: string;
  iconOnly?: boolean;
  variant?: "primary" | "dark" | "outline" | "light" | "ghost-light";
};

/** Opens the email popup (copy address + Gmail / Outlook / Yahoo, web and app). Use the QuoteForm where a form is required. */
export function QuoteButton({ context, label = "Request a Quote", className = "", iconOnly = false, variant = "primary" }: Props) {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      className={`btn btn-${variant} ${className}`}
      onClick={() => dispatch(openQuote(context))}
      aria-haspopup="dialog"
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
    >
      {iconOnly ? <ArrowUpRight className="size-5" aria-hidden /> : label}
    </button>
  );
}
