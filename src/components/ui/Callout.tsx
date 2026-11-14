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
        "flex flex-col gap-2 border px-3 py-3 sm:flex-row sm:items-baseline sm:gap-3",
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
