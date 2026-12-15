import { LegalPage } from "../_components/legal-page";
import { PRIVACY } from "../_content/privacy";

export const metadata = { title: "Privacy Policy · Command Center" };

/** /privacy: the privacy policy. Words live in _content/privacy.ts. */
export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
