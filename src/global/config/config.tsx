import {
  IconCash,
  IconLayoutDashboard,
  IconLifebuoy,
  IconSettings,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";
import type { ReactNode } from "react";

/** One link in the main navigation (sidebar on desktop, tab bar on phones). */
export interface NavbarItem {
  icon: ReactNode;
  label: string;
  href: string;
}

const ICON = { size: 20, stroke: 1.6 } as const;

/** App-wide settings that more than one component reads. */
export const APPCONFIG = {
  navbar: [
    { href: "/", label: "Dashboard", icon: <IconLayoutDashboard {...ICON} /> },
    { href: "/clients", label: "Clients", icon: <IconUsers {...ICON} /> },
    { href: "/leads", label: "Leads", icon: <IconUserPlus {...ICON} /> },
    { href: "/money", label: "Money", icon: <IconCash {...ICON} /> },
    { href: "/life-vest", label: "Life vest", icon: <IconLifebuoy {...ICON} /> },
    { href: "/settings", label: "Settings", icon: <IconSettings {...ICON} /> },
  ] satisfies NavbarItem[],
  /**
   * Where "Help" emails go, where bug and feature reports are delivered, the
   * address they are sent from (it must be on a domain verified in Resend),
   * and the contact the Terms and Privacy pages give. Empty hides Help and the
   * feedback button.
   */
  supportEmail: "support@theexceptionalbusinessco.com" as string,
};

/**
 * The nav icon for a top-level page, so its header can wear the same icon as
 * its sidebar link. Looked up by href so the two can't drift apart.
 */
export function navIconFor(href: (typeof APPCONFIG.navbar)[number]["href"]): ReactNode {
  return APPCONFIG.navbar.find((item) => item.href === href)?.icon;
}
