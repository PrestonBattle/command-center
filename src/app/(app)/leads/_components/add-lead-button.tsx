"use client";

import { Button } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { use } from "react";
import { createLead } from "../actions";
import { EMPTY_LEAD } from "../_lib/lead-form-values";
import type { SourceOption } from "../_lib/sources";
import { LeadFormDialog } from "./lead-form-dialog";

/**
 * "Add lead" button and its dialog. New leads start in the New column.
 * Sources come from the page's query; the page wraps this in Suspense.
 */
export function AddLeadButton({ sourcesPromise }: { sourcesPromise: Promise<SourceOption[]> }) {
  const [opened, { open, close }] = useDisclosure(false);
  const sources = use(sourcesPromise);

  return (
    <>
      <Button leftSection={<IconPlus size={18} aria-hidden />} onClick={open}>
        Add lead
      </Button>
      <LeadFormDialog
        opened={opened}
        onClose={close}
        title="Add a lead"
        initialValues={EMPTY_LEAD}
        action={createLead}
        submitLabel="Add lead"
        sources={sources}
      />
    </>
  );
}
