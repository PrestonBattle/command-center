"use client";

import { Button, Textarea } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { addClientNote } from "../../actions";
import { noteSchema, type NoteFormValues } from "../../_lib/schemas";

/** A note for the timeline: a call summary, what they asked for. Clears once saved. */
export function AddNoteForm({ clientId }: { clientId: string }) {
  const { form, onSubmit, pending, formError } = useActionForm<NoteFormValues>({
    schema: noteSchema,
    action: addClientNote,
    initialValues: { clientId, body: "" },
    onSuccess: () => form.setFieldValue("body", ""),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <Textarea label="Add a note" placeholder="Called about renewing in March" autosize minRows={2} maxRows={6} key={form.key("body")} {...form.getInputProps("body")} />
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <Button type="submit" variant="light" color="ink" className="self-end" loading={pending}>
        Add note
      </Button>
    </form>
  );
}
