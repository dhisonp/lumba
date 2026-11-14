import { cn } from "../../lib/cn";

type Align = "left" | "right";

interface TableProps {
  /* Names the scroll region so keyboard users can reach and pan wide tables. */
  label: string;
  children: React.ReactNode;
  /* Drop the outer hairline when a Panel already supplies one. */
  framed?: boolean;
  className?: string;
}

export function Table({ label, children, framed = true, className }: TableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn("overflow-x-auto", framed && "border border-black", className)}
    >
      <table className="w-full border-collapse">{children}</table>
    </div>
  );
}

interface TablePartProps {
  children: React.ReactNode;
  className?: string;
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return <thead className="border-b border-black bg-gray-50">{children}</thead>;
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>;
}

/* Totals sit under a double rule, as in a paper ledger. */
export function TableFoot({ children }: { children: React.ReactNode }) {
  return <tfoot className="border-t-[3px] border-double border-black">{children}</tfoot>;
}

export function TableRow({ children, className }: TablePartProps) {
  return <tr className={cn("border-b border-gray-200 last:border-b-0", className)}>{children}</tr>;
}

interface TableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: Align;
}

export function TableHeaderCell({ align = "left", className, ...props }: TableHeaderCellProps) {
  return (
    <th
      scope="col"
      className={cn(
        "whitespace-nowrap px-4 py-2 font-mono text-xs font-bold uppercase tracking-wide text-gray-600",
        align === "right" ? "text-right" : "text-left",
        className
      )}
      {...props}
    />
  );
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: Align;
  variant?: "text" | "mono";
}

export function TableCell({
  align = "left",
  variant = "mono",
  className,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn(
        "whitespace-nowrap px-4 py-2.5",
        variant === "mono" ? "font-mono text-sm tabular-nums" : "font-text text-base",
        align === "right" && "text-right",
        className
      )}
      {...props}
    />
  );
}
