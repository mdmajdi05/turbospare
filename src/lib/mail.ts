import { SITE_EMAIL } from "./site";

export type MailDraft = { subject: string; body: string };
export type Provider = "gmail" | "outlook" | "yahoo" | "default";
export type Platform = "ios" | "android" | "desktop";

const e = encodeURIComponent;

/** Gmail web compose – the destination used after every quote form submit. */
export const gmailWeb = (d: MailDraft) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_EMAIL}&su=${e(d.subject)}&body=${e(d.body)}`;

const web = (p: Provider, d: MailDraft) => {
  switch (p) {
    case "gmail": return gmailWeb(d);
    case "outlook": return `https://outlook.office.com/mail/deeplink/compose?to=${SITE_EMAIL}&subject=${e(d.subject)}&body=${e(d.body)}`;
    case "yahoo": return `https://compose.mail.yahoo.com/?to=${SITE_EMAIL}&subject=${e(d.subject)}&body=${e(d.body)}`;
    default: return `mailto:${SITE_EMAIL}?subject=${e(d.subject)}&body=${e(d.body)}`;
  }
};

const ANDROID_PKG: Record<Exclude<Provider, "default">, string> = {
  gmail: "com.google.android.gm",
  outlook: "com.microsoft.office.outlook",
  yahoo: "com.yahoo.mobile.client.android.mail",
};

/** App deep link. Returns the best available URL for the platform; falls back to the web compose URL. */
export function appLink(p: Provider, d: MailDraft, platform: Platform): string {
  const q = `subject=${e(d.subject)}&body=${e(d.body)}`;
  if (p === "default") return `mailto:${SITE_EMAIL}?${q}`;
  if (platform === "android") {
    return `intent://${SITE_EMAIL}?${q}#Intent;scheme=mailto;package=${ANDROID_PKG[p]};S.browser_fallback_url=${e(web(p, d))};end`;
  }
  if (p === "gmail") return platform === "ios" ? `googlegmail:///co?to=${SITE_EMAIL}&${q}` : `mailto:${SITE_EMAIL}?${q}`;
  if (p === "outlook") return `ms-outlook://compose?to=${SITE_EMAIL}&${q}`;
  return platform === "ios" ? `ymail://mail/compose?to=${SITE_EMAIL}&${q}` : `mailto:${SITE_EMAIL}?${q}`;
}

export const webLink = web;

export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
}

export const INQUIRY_TYPES = [
  "Request a Quote", "Request Product Information", "Bulk Order Inquiry", "Product Availability Inquiry",
  "Technical Specification Inquiry", "General Inquiry", "Contact Sales Team",
] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export type QuoteFields = {
  inquiryType: string; fullName: string; company: string; email: string; phone: string; country: string;
  productName: string; partNumber: string; quantity: string; message: string; attachmentName?: string; sourceUrl?: string;
};

export function buildDraftFromForm(f: QuoteFields): MailDraft {
  const subject = [f.inquiryType, f.partNumber || f.productName, f.company || f.fullName].filter(Boolean).join(" – ").slice(0, 120);
  const lines = [
    `Inquiry type: ${f.inquiryType}`,
    `Name: ${f.fullName}`,
    `Email: ${f.email}`,
    ...(f.company ? [`Company: ${f.company}`] : []),
    ...(f.phone ? [`Phone: ${f.phone}`] : []),
    ...(f.country ? [`Country: ${f.country}`] : []),
    "",
    ...(f.productName ? [`Product name: ${f.productName}`] : []),
    `Part number / MPN: ${f.partNumber || "-"}`,
    `Required quantity: ${f.quantity || "-"}`,
    ...(f.attachmentName ? [`Attachment (please attach in this email): ${f.attachmentName}`] : []),
    ...(f.sourceUrl ? [`Page: ${f.sourceUrl}`] : []),
    "",
    "Details:",
    f.message || "-",
  ];
  return { subject, body: lines.join("\n") };
}

export type QuoteContext = { productName?: string; partNumber?: string; url?: string; note?: string };

export function buildDraftFromContext(c: QuoteContext = {}): MailDraft {
  const subject = c.partNumber || c.productName ? `Quote request – ${[c.productName, c.partNumber].filter(Boolean).join(" ")}`.slice(0, 120) : "Quote request – aircraft / turbine spare parts";
  const lines = [
    "Hello Turbospare Sales,",
    "",
    "Please quote the following:",
    `Product: ${c.productName || "-"}`,
    `Part number / MPN: ${c.partNumber || "-"}`,
    "Quantity: ",
    "Condition and documents required: ",
    "Equipment (model / serial): ",
    ...(c.url ? [`Page: ${c.url}`] : []),
    "",
    "Company: ",
    "Name: ",
    "Country / delivery location: ",
  ];
  return { subject, body: lines.join("\n") };
}
