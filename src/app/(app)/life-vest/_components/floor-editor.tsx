"use client";

import { notifications } from "@mantine/notifications";
import { FloorForm } from "@/global/components/floor/floor-form";
import type { OneTimeCosts } from "@/global/lib/floor-form";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import { updateFloor } from "../actions";

/** The shared FloorForm in edit mode, with a confirmation once saved. */
export function FloorEditor({ initialValues, oneTime }: { initialValues: FloorFormValues; oneTime: OneTimeCosts }) {
  return (
    <FloorForm
      initialValues={initialValues}
      oneTime={oneTime}
      action={updateFloor}
      submitLabel="Save changes"
      onSuccess={() => notifications.show({ title: "Saved", message: "Your floor is updated.", color: "green" })}
    />
  );
}
