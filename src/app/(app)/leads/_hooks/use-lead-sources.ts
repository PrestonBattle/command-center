"use client";

import { createContext, useContext } from "react";
import type { SourceOption } from "../_lib/sources";

/**
 * The org's lead sources, provided once by the Leads section so every card
 * (its Edit form and its source line) can read them without passing them
 * through the board, column and card.
 */
export const LeadSourcesContext = createContext<SourceOption[]>([]);

/** The lead sources from the nearest LeadSourcesContext. */
export function useLeadSources(): SourceOption[] {
  return useContext(LeadSourcesContext);
}
