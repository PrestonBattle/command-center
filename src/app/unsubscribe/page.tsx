import Link from "next/link";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { UnsubscribeConfirm } from "./_components/unsubscribe-confirm";
import { EMAIL_NAMES, readToken } from "./_lib/read-token";

export const metadata = { title: "Unsubscribe · Command Center" };

type Props = { searchParams: Promise<{ t?: string }> };

/**
 * Where an email's unsubscribe link lands. Readable signed out. Opening it
 * changes nothing; the button does (see the action for why).
 */
export default async function UnsubscribePage({ searchParams }: Props) {
  const token = (await searchParams).t;
  const target = readToken(token);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-14">
      <h1 className="font-display text-3xl font-bold">Unsubscribe</h1>
      <GlassPanel>
        {target && token ? (
          <UnsubscribeConfirm token={token} emailName={EMAIL_NAMES[target.kind]} />
        ) : (
          <p>
            This link isn&apos;t valid. You can change which emails you get in{" "}
            <Link href="/settings?tab=notifications" className="underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
              Settings
            </Link>
            .
          </p>
        )}
      </GlassPanel>
    </div>
  );
}
