import { IconHelpCircle } from "@tabler/icons-react";
import { APPCONFIG } from "@/global/config/config";
import { NAV_ACTION_CLASS } from "./nav-item-class";

/**
 * "Help": opens an email to support. Renders nothing until a support
 * address is set in APPCONFIG, so a placeholder never ships as a dead link.
 */
export function HelpLink() {
  const email = APPCONFIG.supportEmail;
  if (!email) return null;
  return (
    <a href={`mailto:${email}?subject=${encodeURIComponent("Command Center help")}`} className={`${NAV_ACTION_CLASS} hover:text-[var(--text)]`}>
      <IconHelpCircle size={18} stroke={1.6} aria-hidden className="shrink-0" />
      Help
      <span className="sr-only"> (opens your email app)</span>
    </a>
  );
}
