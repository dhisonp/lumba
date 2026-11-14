import { cn } from "../../lib/cn";
import { type Tone, toneBorder, toneGlyph, toneSurface, toneText } from "../../lib/tone";

interface CalloutProps {
  tone: Tone;
  code: string;
  children: React.ReactNode;
}

export function Callout({ tone, code, children }: CalloutProps) {
  return (
    <div
      className={cn(
        "flex items-baseline gap-2 border px-2 py-1.5",
        toneBorder[tone],
        toneSurface[tone]
      )}
    >
      <span className={cn("whitespace-nowrap font-mono text-xs font-bold", toneText[tone])}>
        <span aria-hidden="true">{toneGlyph[tone]} </span>
        {code}
      </span>
      <span className="font-text text-sm text-black">{children}</span>
    </div>
  );
}
