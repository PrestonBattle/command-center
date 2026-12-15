/**
 * A CSV file download as a route handler's Response. Shared by Settings'
 * data export and the report CSVs, so every download gets the same headers.
 */
export function csvResponse(filename: string, csv: string): Response {
  // The byte-order mark makes Excel read the file as UTF-8, so names with
  // accents survive. Sheets and Numbers ignore it.
  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      // Someone's business data: never cached by a browser or a proxy.
      "Cache-Control": "private, no-store",
    },
  });
}
