import Link from "next/link";
import { Text } from "@mantine/core";
import { AuthHeader } from "../_components/auth-header";
import { ForgotPasswordFlow } from "./_components/forgot-password-flow";

export const metadata = { title: "Reset your password" };

/**
 * Forgot password: email → code → new password, then straight into the app.
 * A code rather than a link so it works when the email is opened on another
 * device (a link would sign in that device instead).
 */
export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <AuthHeader
          title="Reset your password"
          description="We'll email you a code to set a new one."
        />
        <ForgotPasswordFlow />
        <Text className="mt-6 text-center text-[var(--text-muted)]" size="sm">
          Remembered it?{" "}
          {/* Plain Link: a server component can't hand Link to Mantine's Anchor. */}
          <Link href="/auth/login" className="text-[var(--text)] underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
            Sign in
          </Link>
        </Text>
      </div>
    </div>
  );
}
