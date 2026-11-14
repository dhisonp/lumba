import { useId } from "react";
import { Label } from "./Label";

/* Spread onto the control so its description and validity can never disagree with the Field. */
export interface FieldControl {
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (control: FieldControl) => React.ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const noteId = useId();
  const note = error ?? hint;

  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <Label className="block">{label}</Label>
        {children({
          "aria-describedby": note ? noteId : undefined,
          "aria-invalid": error ? true : undefined,
        })}
      </label>
      {note && (
        <p id={noteId} className={`font-mono text-xs ${error ? "text-red-600" : "text-gray-600"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
