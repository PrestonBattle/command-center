"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Anchor,
  Button,
  PasswordInput,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { IconAlertCircle } from "@tabler/icons-react";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { AuthHeader } from "../_components/auth-header";
import { loginSchema } from "./validation";
import { LoginUser } from "./actions/login";


/**
 * Two fields, one panel.
 *
 * Unlike signup, errors here never land on a specific field. "Wrong
 * password" on the password input would confirm the email exists, which
 * is exactly the thing worth not confirming. Everything goes to the banner
 * with one message.
 */
export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { email: "", password: "" },
    validate: zod4Resolver(loginSchema),
  });

  const handleSubmit = form.onSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await LoginUser(values);

      if (!result.success) {
        setFormError(result.error ?? "Something went wrong. Try again.");
        return;
      }

      router.push("/");
      // Discards the client-side router cache so server components
      // re-render with the session that was just established.
      router.refresh();
    });
  });

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <AuthHeader title="Welcome back" description="Sign in to your command center." />

        <GlassPanel padding="lg">
          <form onSubmit={handleSubmit} noValidate>
            <Stack gap="md">
              {formError && (
                <Alert
                  color="red"
                  icon={<IconAlertCircle size={16} />}
                  title="Couldn't sign you in"
                >
                  {formError}
                </Alert>
              )}

              <TextInput
                label="Email"
                placeholder="you@acmedental.com"
                autoComplete="email"
                {...form.getInputProps("email")}
              />

              <PasswordInput
                label="Password"
                autoComplete="current-password"
                {...form.getInputProps("password")}
              />

              <Anchor
                component={Link}
                href="/auth/forgot-password"
                size="sm"
                className="-mt-1 self-end text-[var(--text)] underline"
              >
                Forgot password?
              </Anchor>

              <Button
                type="submit"
                size="lg"
                fullWidth
                mt="sm"
                loading={isPending}
              >
                Sign in
              </Button>
            </Stack>
          </form>
        </GlassPanel>

        <Text className="mt-6 text-center text-[var(--text-muted)]" size="sm">
          Don&apos;t have an account?{" "}
          <Anchor
            component={Link}
            href="/auth/signup"
            size="sm"
            className="text-[var(--text)] underline"
          >
            Sign up
          </Anchor>
        </Text>
      </div>
    </div>
  );
}