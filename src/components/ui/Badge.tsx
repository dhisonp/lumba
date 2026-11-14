import { cn } from "../../lib/cn";
import { type Tone, toneBorder, toneText } from "../../lib/tone";

interface BadgeProps {
  tone?: Tone;
  children: React.ReactNode;
}

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap border px-1 font-mono text-xs uppercase tracking-wide",
        toneBorder[tone],
        tone === "neutral" ? "text-black" : toneText[tone]
      )}
    >
      {children}
    </span>
  );
}
