import Link from "next/link";
import { IconBrain } from "@tabler/icons-react";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { Callout } from "@/global/components/layout";
import { formatLongDate } from "@/global/lib/dates";
import type { LegalDoc } from "../_content/types";

/**
 * A terms or privacy page: brand, the one h1, a draft notice, then the
 * sections on one readable card. Static: no data, no client JavaScript.
 */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:py-14">
      <Link
        href="/"
        className="flex items-center gap-2 self-start font-display text-lg font-bold focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        <IconBrain size={24} stroke={1.6} aria-hidden className="text-[var(--accent)]" />
        Command Center
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{doc.title}</h1>
        <p className="text-[var(--text-muted)]">{doc.description}</p>
        <p className="text-sm text-[var(--text-faint)]">Last updated {formatLongDate(doc.updated)}</p>
      </header>
      {/* Template wording until reviewed: the page says so rather than implying legal sign-off. */}
      <Callout tone="warn" title="Draft — not yet reviewed">
        This page is a working draft. Its wording hasn&apos;t been reviewed by a lawyer yet.
      </Callout>
      <GlassPanel padding="lg">
        <div className="flex flex-col gap-8">
          {doc.sections.map((s) => (
            <section key={s.heading} className="flex flex-col gap-3">
              <h2 className="font-display text-xl font-bold">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
        </div>
      </GlassPanel>
      <nav aria-label="Legal" className="flex gap-4 text-sm">
        <Link href="/terms" className="underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">Terms</Link>
        <Link href="/privacy" className="underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">Privacy</Link>
      </nav>
    </div>
  );
}
