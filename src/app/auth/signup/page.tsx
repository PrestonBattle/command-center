import Link from "next/link";
import { Text } from "@mantine/core";
import { SignupFlow } from "./_components/signup-flow";

export const metadata = { title: "Create your account" };

/**
 * Signup: one short form, then the emailed-code step when Supabase's
 * "Confirm email" is on. The flow is client-side; this page is just the
 * frame around it.
 */
export default function SignUpPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <SignupFlow />
        <Text className="mt-4 text-center text-[var(--text-muted)]" size="sm">
          By signing up you agree to the{" "}
          <Link href="/terms" className="text-[var(--text)] underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-[var(--text)] underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
            Privacy Policy
          </Link>
          .
        </Text>
        <Text className="mt-6 text-center text-[var(--text-muted)]" size="sm">
          Already have an account?{" "}
          {/* Plain Link: a server component can't hand Link to Mantine's Anchor. */}
          <Link
            href="/auth/login"
            className="text-[var(--text)] underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            Log in
          </Link>
        </Text>
      </div>
    </div>
  );
}
