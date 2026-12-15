import { cookies } from "next/headers";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { PageHeader } from "@/global/components/layout";
import { PageTabs } from "@/global/components/page-tabs";
import { navIconFor } from "@/global/config/config";
import { THEME_COOKIE, toThemeId } from "@/global/lib/themes";
import { AccountTab } from "./_components/account-tab";
import { BusinessTab } from "./_components/business-tab";
import { ExportPanel } from "./_components/export-panel";
import { NotificationsTab } from "./_components/notifications-tab";
import { ThemePicker } from "./_components/theme-picker";
import { SETTINGS_TABS, settingsTabHref, toSettingsTab } from "./_lib/tabs";
import { getSettingsView } from "./_server/queries";

type Props = { searchParams: Promise<{ tab?: string }> };

/**
 * Settings, in five tabs (Business, Account, Appearance, Notifications, Data). Only the tab
 * on screen loads its data: the Appearance theme comes from a cookie and
 * Data needs nothing, so those two are instant.
 */
export default async function SettingsPage({ searchParams }: Props) {
  const tab = toSettingsTab((await searchParams).tab);
  // The theme comes from a cookie, not the database, so it's ready at once.
  const theme = toThemeId((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <>
      <PageHeader title="Settings" icon={navIconFor("/settings")} description="Your business, your account, how it looks, your emails, and your data." />
      <PageTabs label="Settings sections" tabs={SETTINGS_TABS} current={tab} hrefFor={settingsTabHref} />
      {tab === "business" && <BusinessTab viewPromise={getSettingsView()} />}
      {tab === "account" && <AccountTab viewPromise={getSettingsView()} />}
      {tab === "appearance" && (
        <GlassPanel title="Appearance">
          <ThemePicker initial={theme} />
        </GlassPanel>
      )}
      {tab === "notifications" && <NotificationsTab viewPromise={getSettingsView()} />}
      {tab === "data" && <ExportPanel />}
    </>
  );
}
