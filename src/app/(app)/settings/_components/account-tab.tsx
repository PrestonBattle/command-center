import { APPCONFIG } from "@/global/config/config";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { HelpLink } from "@/global/components/nav/help-link";
import { FeedbackButton } from "@/global/components/feedback/feedback-button";
import { TourButton } from "@/global/components/tour/tour-button";
import { SignOutButton } from "@/global/components/nav/sign-out-button";
import { SectionBoundary } from "@/global/components/section-boundary";
import { sendFeedback } from "../../actions";
import type { SettingsView } from "../_server/queries";
import { ProfileSection } from "./profile-section";
import { SettingsFormSkeleton } from "./settings-form-skeleton";
import { SignInSection } from "./sign-in-section";

/**
 * The Account tab: who you are, how you sign in, and (on phones only) the tour, bug reports, Help
 * and Sign out. The desktop sidebar already has those two; phones have no
 * room for them in the bottom tab bar, so they live here.
 */
export function AccountTab({ viewPromise }: { viewPromise: Promise<SettingsView> }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <SectionBoundary skeleton={<SettingsFormSkeleton title="Your profile" label="your profile" fields={3} />} errorMessage="Couldn't load your profile.">
          <ProfileSection viewPromise={viewPromise} />
        </SectionBoundary>
        <SectionBoundary skeleton={<SettingsFormSkeleton title="Sign-in" label="your sign-in" fields={4} />} errorMessage="Couldn't load your sign-in details.">
          <SignInSection viewPromise={viewPromise} />
        </SectionBoundary>
      </div>
      <GlassPanel title="Help and sign out" className="sm:hidden">
        <TourButton />
        {APPCONFIG.supportEmail && <FeedbackButton action={sendFeedback} />}
        <HelpLink />
        <SignOutButton />
      </GlassPanel>
    </div>
  );
}
