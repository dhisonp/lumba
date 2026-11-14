import { cn } from "../../lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "border-black bg-emerald-400 text-black hover:border-emerald-500 hover:bg-emerald-500 hover:text-white",
  secondary: "border-goldenrod-500 bg-transparent text-black hover:bg-goldenrod-500",
  ghost: "border-transparent bg-transparent text-black hover:bg-gray-100",
  danger: "border-red-500 bg-transparent text-red-700 hover:bg-red-500 hover:text-white",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant: Variant;
}

export function Button({ variant, className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "min-h-11 border px-4 py-2 font-sans text-sm font-medium uppercase tracking-wide",
        "disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
