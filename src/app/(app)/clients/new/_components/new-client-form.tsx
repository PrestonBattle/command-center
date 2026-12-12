"use client";

import { TextInput } from "@mantine/core";
import type { ReactNode } from "react";
import { Callout, FormActions } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { createClient } from "../../actions";
import { RetainerFields } from "../../_components/retainer-fields";
import { EMPTY_NEW_CLIENT, newClientSchema, type NewClientFormValues } from "../../_lib/new-client-schema";

/**
 * Name, email and an optional retainer. Used in the "Add client" dialog and
 * on /clients/new (the direct link and the phone fallback).
 */
export function NewClientForm({ back }: { back: ReactNode }) {
  // Controlled: the retainer switch shows and hides fields as you flip it.
  const { form, onSubmit, pending, formError } = useActionForm<NewClientFormValues>({
    schema: newClientSchema,
    action: createClient,
    initialValues: { ...EMPTY_NEW_CLIENT },
    mode: "controlled",
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <TextInput label="Client name" withAsterisk data-autofocus autoComplete="organization" key={form.key("name")} {...form.getInputProps("name")} />
      <TextInput label="Email (optional)" type="email" description="Becomes their main contact" key={form.key("email")} {...form.getInputProps("email")} />
      <RetainerFields form={form} />
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <FormActions submitLabel="Add client" pending={pending} back={back} />
    </form>
  );
}
