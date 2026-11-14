import { cn } from "../../lib/cn";

export interface KeyValueItem {
  term: string;
  detail: React.ReactNode;
}

interface KeyValueProps {
  items: KeyValueItem[];
  className?: string;
}

export function KeyValue({ items, className }: KeyValueProps) {
  return (
    <dl className={cn("divide-y divide-gray-200", className)}>
      {items.map((item) => (
        <div key={item.term} className="flex items-baseline justify-between gap-3 py-1">
          <dt className="font-mono text-xs uppercase tracking-wide text-gray-600">{item.term}</dt>
          <dd className="text-right font-mono text-xs tabular-nums text-black">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
