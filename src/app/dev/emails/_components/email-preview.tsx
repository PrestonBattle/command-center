import { GlassPanel } from "@/global/components/glass/glass-panel";
import type { RenderedEmail } from "@/global/lib/emails/render-email";

/**
 * One email as it would arrive: the subject, the HTML in a sandboxed frame
 * (scripts off, so it behaves like an inbox), and the plain-text version.
 */
export function EmailPreview({ title, email }: { title: string; email: RenderedEmail }) {
  return (
    <GlassPanel title={title}>
      <p className="mb-3 text-sm">
        <span className="text-[var(--text-muted)]">Subject: </span>
        {email.subject}
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <iframe
          title={`${title}, HTML version`}
          srcDoc={email.html}
          sandbox=""
          className="h-[640px] w-full rounded-lg border border-[var(--divider)] bg-white"
        />
        <pre className="h-[640px] overflow-auto whitespace-pre-wrap rounded-lg border border-[var(--divider)] p-4 text-sm">
          {email.text}
        </pre>
      </div>
    </GlassPanel>
  );
}
