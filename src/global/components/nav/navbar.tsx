"use client";

import { IconBrain } from "@tabler/icons-react";
import { APPCONFIG } from "@/global/config/config";
import { useNavTarget } from "@/global/hooks/use-nav-target";
import Glass from "../glass/glass";
import { NavbarLink } from "./link";
import { NavOrb } from "./nav-orb";
import { FeedbackButton } from "@/global/components/feedback/feedback-button";
import { TourButton } from "@/global/components/tour/tour-button";
import type { ActionResult } from "@/global/lib/action-result";
import type { FeedbackFormValues } from "@/global/lib/schemas/feedback";
import { HelpLink } from "./help-link";
import { SignOutButton } from "./sign-out-button";

/**
 * Desktop sidebar. Hidden below `sm`, where MobileNav takes over.
 *
 * It is `fixed`, not `sticky`: sticky silently stops working when any
 * ancestor becomes a scroll container (an `overflow-x: hidden` on html or
 * body did exactly that), and the sidebar then scrolled away with the page.
 * Fixed can't be broken that way. The empty `w-56` wrapper holds the sidebar's
 * place in the flex row, and `left` mirrors the centred 1500px column.
 */
export function Navbar({ sendFeedback }: { sendFeedback: (values: FeedbackFormValues) => Promise<ActionResult> }) {
  const { index, goTo } = useNavTarget();

  return (
    <div className="hidden w-56 shrink-0 sm:block">
      <Glass className="app-nav app-sidebar fixed left-[max(1rem,calc((100%-1500px)/2+1rem))] top-4 h-[calc(100dvh-2rem)] w-56 rounded-3xl">
        <nav aria-label="Main" data-tour="nav" className="flex h-full flex-col gap-1 px-3 py-4">
          <div className="mb-4 flex items-center gap-2.5 px-3">
            <IconBrain
              size={22}
              stroke={1.6}
              aria-hidden
              className="shrink-0 text-[var(--accent)]"
            />
            <p className="whitespace-nowrap font-display text-base font-bold">
              Command Center
            </p>
          </div>

          {/* isolate: the orb sits behind the links but above the sidebar's glass. */}
          <div className="relative isolate flex flex-col gap-1">
            <NavOrb index={index} />
            {APPCONFIG.navbar.map((link, i) => (
              <NavbarLink
                key={link.href}
                href={link.href}
                label={link.label}
                leftSection={link.icon}
                active={i === index}
                onNavigate={() => goTo(link.href)}
              />
            ))}
          </div>

          <div className="mt-auto border-t border-[var(--divider)] pt-2">
            <TourButton />
            {APPCONFIG.supportEmail && <FeedbackButton action={sendFeedback} />}
            <HelpLink />
            <SignOutButton />
          </div>
        </nav>
      </Glass>
    </div>
  );
}
