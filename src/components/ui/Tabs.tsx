
import { useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  label: string;
  items: [TabItem, ...TabItem[]];
}

export function Tabs({ label, items }: TabsProps) {
  const [activePosition, setActivePosition] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  function moveFocus(event: React.KeyboardEvent) {
    const targets: Record<string, number> = {
      ArrowRight: (activePosition + 1) % items.length,
      ArrowLeft: (activePosition - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActivePosition(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="border border-black">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={moveFocus}
        className="flex border-b border-black bg-gray-50"
      >
        {items.map((item, position) => {
          const selected = position === activePosition;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[position] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActivePosition(position)}
              className={cn(
                "border-r border-black px-2.5 py-1 font-mono text-xs uppercase tracking-wide",
                selected ? "bg-black font-bold text-white" : "text-gray-600 hover:bg-gray-200"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, position) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          tabIndex={0}
          hidden={position !== activePosition}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
