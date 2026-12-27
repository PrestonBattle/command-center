"use client";

import Link from "next/link";
import { APPCONFIG } from "@/global/config/config";
import { useNavTarget } from "@/global/hooks/use-nav-target";
import Glass from "../glass/glass";
import { NavOrb } from "./nav-orb";

/**
 * Bottom tab bar on phones (below `sm`). Same links as the sidebar, read
 * from APPCONFIG so the two can't drift apart.
 */
export function MobileNav() {
  const { index, goTo } = useNavTarget();

  return (
    <Glass className="app-nav fixed inset-x-3 bottom-3 z-20 rounded-3xl sm:hidden">
      <nav aria-label="Main" data-tour="mobile-nav" className="relative isolate">
        <NavOrb index={index} />
        {/* One column per APPCONFIG.navbar item; update if the list changes. */}
        <ul className="grid grid-cols-6">
          {APPCONFIG.navbar.map((link, i) => {
            const active = i === index;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onNavigate={() => goTo(link.href)}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold tracking-tight",
                    "focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
                    active ? "text-[var(--accent)]" : "text-[var(--text-muted)]",
                  ].join(" ")}
                >
                  <span aria-hidden>{link.icon}</span>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Glass>
  );
}
