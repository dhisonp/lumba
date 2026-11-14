import { cn } from "../../lib/cn";
import { type Tone, toneGlyph, toneText } from "../../lib/tone";

interface StatusProps {
  tone: Tone;
  children: React.ReactNode;
}

export function Status({ tone, children }: StatusProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 whitespace-nowrap font-mono text-xs uppercase tracking-wide",
        toneText[tone]
      )}
    >
      <span aria-hidden="true">{toneGlyph[tone]}</span>
      {children}
    </span>
  );
}
