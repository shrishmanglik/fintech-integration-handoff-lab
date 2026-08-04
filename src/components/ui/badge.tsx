import * as React from "react";

import { cn } from "@/lib/utils";

const tones = {
  info: "border-sky-400/35 bg-sky-400/10 text-sky-200",
  success: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
  warning: "border-amber-400/35 bg-amber-400/10 text-amber-100",
  danger: "border-rose-400/35 bg-rose-400/10 text-rose-100",
  neutral: "border-slate-600 bg-slate-800 text-slate-200",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
