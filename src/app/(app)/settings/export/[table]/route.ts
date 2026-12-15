import { notFound } from "next/navigation";
import { csvResponse } from "@/global/lib/csv-response";
import { isExportKey } from "../../_lib/export-tables";
import { buildExport } from "../../_server/export";

/*
 * A route handler, not a server action: this is a read that ends in a file
 * download, which a plain <a href download> does best (no JavaScript, works
 * from any browser). CLAUDE.md's "no API routes" rule is about mutations;
 * this one only reads, through the data layer, and redirects to login when
 * signed out like every page.
 */

type Context = { params: Promise<{ table: string }> };

/** GET /settings/export/clients (or contacts, services, payments, leads) → a CSV file. */
export async function GET(_request: Request, { params }: Context) {
  const { table } = await params;
  if (!isExportKey(table)) notFound();
  const { filename, csv } = await buildExport(table);
  return csvResponse(filename, csv);
}
