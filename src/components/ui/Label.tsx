import { cn } from "../../lib/cn";

interface LabelProps {
  children: React.ReactNode;
  className?: string;
}

export function Label({ children, className }: LabelProps) {
  return (
    <span
      className={cn("font-mono text-xs font-bold uppercase tracking-wide text-gray-600", className)}
    >
      {children}
    </span>
  );
}
