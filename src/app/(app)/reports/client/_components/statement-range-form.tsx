import { Button, TextInput } from "@mantine/core";
import type { StatementRange } from "../_lib/statement-range";

/**
 * From / To for the statement. A plain GET form: it updates the URL with no
 * JavaScript, so the range is shareable and survives a refresh.
 */
export function StatementRangeForm({ action, range }: { action: string; range: StatementRange }) {
  return (
    <form method="get" action={action} className="flex flex-wrap items-end gap-2">
      <TextInput type="date" name="from" label="From" defaultValue={range.from} className="w-40" />
      <TextInput type="date" name="to" label="To" defaultValue={range.to} className="w-40" />
      <Button type="submit" variant="light" color="ink">
        Update
      </Button>
    </form>
  );
}
