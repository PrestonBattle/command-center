"use client";

import { use } from "react";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import type { SettingsView } from "../_server/queries";
import { ChangeEmailForm } from "./change-email-form";
import { ChangePasswordForm } from "./change-password-form";

/** The Sign-in panel: change password and change email. A client section: forms. */
export function SignInSection({ viewPromise }: { viewPromise: Promise<SettingsView> }) {
  const { email } = use(viewPromise);
  return (
    <GlassPanel title="Sign-in" description="How you get into Command Center.">
      <div className="grid gap-8 lg:grid-cols-2">
        <ChangePasswordForm />
        <ChangeEmailForm current={email} />
      </div>
    </GlassPanel>
  );
}
