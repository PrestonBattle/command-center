import { BackButton } from "@/global/components/back-button";
import { PageHeader } from "@/global/components/layout";
import { buildMonthlyEmail } from "@/global/lib/emails/monthly-email";
import { buildWeeklyDigest } from "@/global/lib/emails/weekly-digest";
import { EmailPreview } from "./_components/email-preview";
import { SAMPLE_MONTH, SAMPLE_QUIET_WEEK, SAMPLE_WEEK } from "./_lib/sample";

/** The emails Command Center sends, built from sample data. Nothing is sent from here. */
export default function DevEmailsPage() {
  return (
    <div className="flex flex-col gap-6">
      <BackButton href="/dev" text="Dev showcases" className="self-start" />
      <PageHeader title="Emails" description="Each email's HTML and plain-text versions, from sample data." />
      <EmailPreview title="Weekly summary" email={buildWeeklyDigest(SAMPLE_WEEK)} />
      <EmailPreview title="Weekly summary, quiet week" email={buildWeeklyDigest(SAMPLE_QUIET_WEEK)} />
      <EmailPreview title="Monthly report" email={buildMonthlyEmail(SAMPLE_MONTH)} />
    </div>
  );
}
