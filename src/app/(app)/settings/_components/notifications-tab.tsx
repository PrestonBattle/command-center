import { SectionBoundary } from "@/global/components/section-boundary";
import type { SettingsView } from "../_server/queries";
import { NotificationsSection } from "./notifications-section";
import { SettingsFormSkeleton } from "./settings-form-skeleton";

/** The Notifications tab: the weekly and monthly emails. */
export function NotificationsTab({ viewPromise }: { viewPromise: Promise<SettingsView> }) {
  return (
    <div className="max-w-2xl">
      <SectionBoundary skeleton={<SettingsFormSkeleton title="Emails" label="your email settings" fields={2} />} errorMessage="Couldn't load your email settings.">
        <NotificationsSection viewPromise={viewPromise} />
      </SectionBoundary>
    </div>
  );
}
