import { SectionBoundary } from "@/global/components/section-boundary";
import type { SettingsView } from "../_server/queries";
import { BusinessSettingsSection } from "./business-settings-section";
import { SettingsFormSkeleton } from "./settings-form-skeleton";

/** The Business tab: name, type and timezone. */
export function BusinessTab({ viewPromise }: { viewPromise: Promise<SettingsView> }) {
  return (
    <div className="max-w-2xl">
      <SectionBoundary skeleton={<SettingsFormSkeleton title="Business" label="your business" fields={3} />} errorMessage="Couldn't load your business details.">
        <BusinessSettingsSection viewPromise={viewPromise} />
      </SectionBoundary>
    </div>
  );
}
