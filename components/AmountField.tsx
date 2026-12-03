"use client";

import { useId } from "react";

/** A labelled amount input with its help or error line. */
export function AmountField({
  label,
  value,
  onChange,
  help,
  invalid,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help: string;
  invalid: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className="min-h-11 max-w-xs rounded-[6px] border border-line bg-field px-3 text-lg"
        value={value}
        aria-describedby={`${id}-help`}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-help`} className={`text-sm ${invalid ? "text-danger" : "text-soil-muted"}`}>
        {help}
      </p>
    </div>
  );
}
