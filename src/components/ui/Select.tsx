import { cn } from "../../lib/cn";

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "control-select w-full rounded-none border border-black bg-white px-3 py-2.5",
        "font-text text-base text-black aria-invalid:border-red-500",
        className
      )}
      {...props}
    />
  );
}
