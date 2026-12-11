"use client";

import { Button } from "@mantine/core";
import { IconFileTypePdf } from "@tabler/icons-react";

/**
 * "Download PDF": opens the browser's print window, where every browser and
 * phone offers Save as PDF. No PDF library needed, and the same page prints
 * on paper. The hint tells people which option to pick.
 */
export function PrintButton() {
  return (
    <div className="flex flex-col items-start gap-1">
      <Button onClick={() => window.print()} leftSection={<IconFileTypePdf size={18} aria-hidden />} aria-describedby="print-hint">
        Download PDF
      </Button>
      <span id="print-hint" className="text-xs text-[var(--text-muted)]">
        Choose &ldquo;Save as PDF&rdquo; in the print window.
      </span>
    </div>
  );
}
