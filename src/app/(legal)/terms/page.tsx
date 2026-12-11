import { LegalPage } from "../_components/legal-page";
import { TERMS } from "../_content/terms";

export const metadata = { title: "Terms of Service · Command Center" };

/** /terms: the terms of service. Words live in _content/terms.ts. */
export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
