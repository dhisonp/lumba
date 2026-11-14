import { cn } from "../../lib/cn";

type Variant = "default" | "strong" | "muted";

const variants: Record<Variant, string> = {
  default: "border-t border-black",
  strong: "border-t-2 border-black",
  muted: "border-t border-gray-200",
};

interface DividerProps {
  variant?: Variant;
  className?: string;
}

export function Divider({ variant = "default", className }: DividerProps) {
  return <hr className={cn("w-full", variants[variant], className)} />;
}
