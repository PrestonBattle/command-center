import { IconLogout } from "@tabler/icons-react";
import { logout } from "@/app/auth/actions/logout";
import { NAV_ACTION_CLASS } from "./nav-item-class";

/**
 * A form, not a click handler: the server action works without JavaScript
 * and keeps auth logic out of the nav.
 */
export function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={logout}>
      <button
        type="submit"
        aria-label={compact ? "Sign out" : undefined}
        // Same look as Help, except the hover turns --bad: it ends the session. The shared class leaves hover colour to each link.
        className={`${NAV_ACTION_CLASS} hover:text-[var(--bad)]`}
      >
        <IconLogout size={18} stroke={1.6} aria-hidden className="shrink-0" />
        {!compact && "Sign out"}
      </button>
    </form>
  );
}
