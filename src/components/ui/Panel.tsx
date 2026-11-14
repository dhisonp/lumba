interface PanelProps {
  title: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
}

export function Panel({ title, meta, children }: PanelProps) {
  return (
    <section aria-label={title} className="border border-black bg-white">
      <div className="flex items-baseline justify-between gap-3 border-b border-black bg-gray-50 px-4 py-2.5">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-black">
          {title}
        </span>
        {meta && <span className="font-mono text-xs text-gray-600">{meta}</span>}
      </div>
      {children}
    </section>
  );
}
