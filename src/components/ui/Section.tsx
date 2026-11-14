interface SectionProps {
  id: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
}

/* A titled block of the page. Breathing room comes from the gap, not from rules. */
export function Section({ id, title, lede, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 py-8 sm:py-10">
      <h2 id={`${id}-title`} className="font-sans text-2xl font-bold tracking-tight text-black">
        {title}
      </h2>
      {lede && <p className="mt-1.5 max-w-prose font-text text-base text-gray-600">{lede}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
