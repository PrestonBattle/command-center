import { GlassPanel } from "@/global/components/glass/glass-panel";
import type { SettingsView } from "../_server/queries";
import { EmailSwitch } from "./email-switch";

/** The two email switches, each saved the moment it's flipped. */
export async function NotificationsSection({ viewPromise }: { viewPromise: Promise<SettingsView> }) {
  const { notifications, email } = await viewPromise;
  return (
    <GlassPanel title="Emails" description={email ? `Sent to ${email}.` : undefined}>
      <div className="flex flex-col gap-5">
        <EmailSwitch
          kind="weekly"
          initial={notifications.weekly}
          label="Weekly summary"
          description="Mondays at 7am: this month against your floor, payments to confirm, and what needs a look."
        />
        <EmailSwitch
          kind="monthly"
          initial={notifications.monthly}
          label="Monthly report"
          description="On the 1st: how last month went, with a link to the full report."
        />
      </div>
    </GlassPanel>
  );
}
