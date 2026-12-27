import { SegmentedControl } from "@mantine/core";
import { useId } from "react";

type ChoiceFieldProps<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
};

/** A labelled two-way choice in a form, full width so both options are easy to hit. */
export function ChoiceField<T extends string>({ label, value, onChange, options }: ChoiceFieldProps<T>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-sm font-semibold">{label}</span>
      <SegmentedControl aria-labelledby={id} fullWidth radius="xl" value={value} onChange={(v) => onChange(v as T)} data={options} />
    </div>
  );
}
