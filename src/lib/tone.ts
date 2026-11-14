export type Tone = "neutral" | "success" | "warning" | "info" | "error";

export const toneText: Record<Tone, string> = {
  neutral: "text-gray-600",
  success: "text-emerald-600",
  warning: "text-goldenrod-700",
  info: "text-ocean-600",
  error: "text-red-600",
};

export const toneBorder: Record<Tone, string> = {
  neutral: "border-black",
  success: "border-emerald-500",
  warning: "border-goldenrod-500",
  info: "border-ocean-500",
  error: "border-red-500",
};

export const toneSurface: Record<Tone, string> = {
  neutral: "bg-gray-50",
  success: "bg-emerald-50",
  warning: "bg-goldenrod-50",
  info: "bg-ocean-50",
  error: "bg-red-50",
};

export const toneFill: Record<Tone, string> = {
  neutral: "bg-black",
  success: "bg-emerald-500",
  warning: "bg-goldenrod-500",
  info: "bg-ocean-500",
  error: "bg-red-500",
};

/* Each tone carries its own shape so state never rests on color alone. */
export const toneGlyph: Record<Tone, string> = {
  neutral: "○",
  success: "●",
  warning: "▲",
  info: "◊",
  error: "■",
};
