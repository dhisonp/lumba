import { useId } from "react";
import { Label } from "./Label";

/* Spread onto the control so its description and validity can never disagree with the Field. */
export interface FieldControl {
  id: string;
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
  const controlId = useId();
  const noteId = useId();
  const note = error ?? hint;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={controlId} className="block">
        {label}
      </Label>
      {children({
        id: controlId,
        "aria-describedby": note ? noteId : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {note && (
        <p id={noteId} className={`font-mono text-xs ${error ? "text-red-600" : "text-gray-600"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
