import { cn } from "../../lib/cn";

interface LabelProps {
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}

export function Label({ children, className, htmlFor }: LabelProps) {
  const classNames = cn("font-mono text-xs font-bold uppercase tracking-wide text-gray-600", className);
  if (htmlFor) {
    return (
      <label htmlFor={htmlFor} className={classNames}>
        {children}
      </label>
    );
  }
  return <span className={classNames}>{children}</span>;
}
