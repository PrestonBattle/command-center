"use client";

import { GlassPanel } from "@/global/components/glass/glass-panel";
import { AuthHeader } from "../../_components/auth-header";
import { useSignupFlow } from "../_hooks/use-signup-flow";
import { SignupForm } from "./signup-form";
import { VerifyEmailForm } from "./verify-email-form";

/**
 * Signup, then (when "Confirm email" is on in Supabase) the emailed-code
 * step. The heading changes with the step, so the page's one <h1> always
 * says where the person is.
 */
export function SignupFlow() {
  const { awaitingCode, needsCode, startOver } = useSignupFlow();

  return (
    <>
      {awaitingCode ? (
        <AuthHeader title="Check your email" description="One more step before you start." />
      ) : (
        <AuthHeader title="Create your account" description="Ready to take command of your business?" />
      )}
      <GlassPanel padding="lg">
        {awaitingCode ? (
          // Keyed so starting over with a new address begins clean.
          <VerifyEmailForm key={awaitingCode} email={awaitingCode} onStartOver={startOver} />
        ) : (
          <SignupForm onNeedsCode={needsCode} />
        )}
      </GlassPanel>
    </>
  );
}
