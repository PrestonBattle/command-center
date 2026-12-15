import type { LegalDoc } from "./types";

/** Privacy policy. Template wording Preston approved on Dec 14; not yet reviewed by a lawyer. */
export const PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  description: "What Command Center collects, why, and what you can do about it.",
  updated: "2026-12-14",
  sections: [
    {
      heading: "Who we are",
      paragraphs: [
        "Command Center is run by The Exceptional Business Co LLC, 373 Sargo Rd, Atlantic Beach, FL 32233. For anything about your privacy, email support@theexceptionalbusinessco.com.",
      ],
    },
    {
      heading: "What we collect",
      paragraphs: [
        "Account details: your name, email address, phone number and password (stored only as a secure hash).",
        "Business details you enter: your business name, type and timezone; your monthly costs and tax set-aside; and your clients, their contacts, services, payments, leads, tags and notes.",
        "Technical details: basic logs such as error messages, the page involved and the time, so we can keep the service working.",
        "Feedback: if you report a bug or suggest a feature in the app, your message comes to us by email, with your account email address and the page you sent it from, so we can reply.",
        "If you subscribe, payment is handled by Stripe. We don't see or store your full card number.",
      ],
    },
    {
      heading: "Why we use it",
      paragraphs: [
        "To run Command Center for you: show your dashboard, calculate your floor, track payments and leads, and send the emails the service needs, such as sign-in codes.",
        "To keep it secure and fix problems. To bill you, if you subscribe. To tell you about important changes.",
        "We don't sell your data, and we don't use it for advertising.",
      ],
    },
    {
      heading: "Who processes it for us",
      paragraphs: [
        "We use a few service providers to run Command Center, for example: Supabase (database and sign-in), Vercel (hosting) and Resend (email). Stripe handles payments if you subscribe.",
        "They process your data only to provide their service to us, under their own security and privacy commitments. Your data is stored in the United States.",
      ],
    },
    {
      heading: "Your clients' information",
      paragraphs: [
        "The details you add about your clients and leads are yours. We store and process them only on your behalf, to provide the service to you, and we don't contact your clients.",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "We use only the cookies Command Center needs: one to keep you signed in, one to remember the color theme you picked on that device, and one to remember that you've seen the app tour, so it doesn't open again. There are no advertising or tracking cookies.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep your data while your account is open. When you ask us to close your account, we delete your data within 30 days, except where the law requires us to keep something (for example, billing records).",
        "Backups are kept for up to 7 days and then overwritten.",
      ],
    },
    {
      heading: "Your choices and rights",
      paragraphs: [
        "You can see and change your information in the app, and download all of it from Settings → Your data.",
        "You can ask us to correct or delete your data, or to close your account, by emailing support@theexceptionalbusinessco.com. Depending on where you live, you may have further rights; we'll honor them.",
      ],
    },
    {
      heading: "Security",
      paragraphs: [
        "Your data is sent over encrypted connections and stored with access limited to your account. No system is perfectly secure; if a breach affects your data, we'll tell you promptly.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        "Command Center is for adults running a business. It isn't meant for anyone under 18, and we don't knowingly collect their information.",
      ],
    },
    {
      heading: "Changes to this policy",
      paragraphs: [
        "If we change this policy in a way that matters, we'll tell you by email or in the app before it takes effect. The date at the top shows when it last changed.",
      ],
    },
  ],
};
