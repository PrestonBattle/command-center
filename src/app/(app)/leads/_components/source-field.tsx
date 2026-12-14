"use client";

import { Select, TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import type { SourceOption } from "../_lib/sources";
import { NEW_SOURCE, type LeadFormValues } from "../_lib/schemas";

type SourceFieldProps = {
  form: UseFormReturnType<LeadFormValues>;
  sources: SourceOption[];
};

/**
 * "Where they came from": a saved source, or "Somewhere new…", which shows a
 * name field. The action creates the new source when the lead is saved.
 */
export function SourceField({ form, sources }: SourceFieldProps) {
  const isNew = form.getValues().source_id === NEW_SOURCE;
  const data = [
    { value: "", label: "Not sure" },
    ...sources.map((s) => ({ value: s.id, label: s.name })),
    { value: NEW_SOURCE, label: "Somewhere new…" },
  ];

  return (
    <>
      <Select
        label="Where they came from (optional)"
        data={data}
        allowDeselect={false}
        searchable
        key={form.key("source_id")}
        {...form.getInputProps("source_id")}
      />
      {isNew && (
        <TextInput
          label="New source"
          placeholder="e.g. Instagram, a referral from Sam"
          data-autofocus
          key={form.key("new_source")}
          {...form.getInputProps("new_source")}
        />
      )}
    </>
  );
}
