"use client";

import { Autocomplete, Button } from "@mantine/core";
import { useActionForm } from "@/global/hooks/use-action-form";
import { Callout } from "@/global/components/layout";
import { addTagSchema } from "../../_lib/schemas";
import { addClientTag } from "../../tag-actions";

/** Type a tag (or pick one you've used before) and add it to this client. */
export function AddTagForm({ clientId, suggestions }: { clientId: string; suggestions: string[] }) {
  const { form, onSubmit, pending, formError } = useActionForm<{ clientId: string; name: string }>({
    schema: addTagSchema,
    action: addClientTag,
    initialValues: { clientId, name: "" },
    mode: "controlled",
    onSuccess: (): void => form.setFieldValue("name", ""),
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <Autocomplete
          label="Add a tag"
          placeholder="e.g. Retainer"
          data={suggestions}
          maxLength={40}
          className="w-56"
          key={form.key("name")}
          {...form.getInputProps("name")}
        />
        <Button type="submit" variant="light" color="ink" loading={pending}>
          Add
        </Button>
      </div>
      {formError && <Callout tone="bad" role="alert" title={formError} />}
    </form>
  );
}
