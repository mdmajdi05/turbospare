"use client";

import { useId, useState } from "react";
import { ExternalLink } from "lucide-react";
import { buildDraftFromForm, gmailWeb, type QuoteFields } from "@/lib/mail";
import { SITE_EMAIL } from "@/lib/site";

type Props = {
  defaultInquiryType?: string;
  defaultProductName?: string;
  defaultPartNumber?: string;
  sourcePath?: string;
  idPrefix?: string;
  showTypeSelect?: boolean;
  submitLabel?: string;
  messageHint?: string;
};
type Errors = Partial<Record<keyof QuoteFields, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function QuoteForm({
  defaultInquiryType = "Request a Quote",
  defaultProductName = "",
  defaultPartNumber = "",
  sourcePath,
  submitLabel = "Continue to Gmail",
  messageHint = "Equipment model, condition, documents & delivery location.",
}: Props) {
  const uid = useId();
  const [values, setValues] = useState<QuoteFields>({
    inquiryType: defaultInquiryType,
    fullName: "",
    company: "",
    email: "",
    phone: "",
    country: "",
    productName: defaultProductName,
    partNumber: defaultPartNumber,
    quantity: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState("");

  const set = (k: keyof QuoteFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  function validate(v: QuoteFields): Errors {
    const e: Errors = {};
    if (v.fullName.trim().length < 2) e.fullName = "Enter your name.";
    if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
    if (!v.productName.trim() && !v.partNumber.trim() && v.message.trim().length < 4) {
      e.partNumber = "Enter a part number or brief inquiry details.";
    }
    if (v.quantity && !/^\d{1,7}$/.test(v.quantity.trim())) e.quantity = "Enter a whole number.";
    if (v.message.length > 1500) e.message = "Keep the message under 1,500 characters.";
    return e;
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const clean = Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]),
    ) as QuoteFields;
    const found = validate(clean);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const draft = buildDraftFromForm({
      ...clean,
      sourceUrl: sourcePath ? `${window.location.origin}${sourcePath}` : window.location.href,
    });
    const url = gmailWeb(draft);
    setSentUrl(url);
    const w = window.open(url, "_blank", "noopener");
    if (!w) window.location.assign(url);
  }

  const field = (
    k: keyof QuoteFields,
    label: string,
    opts: {
      type?: string;
      required?: boolean;
      autoComplete?: string;
      inputMode?: "numeric" | "email" | "text";
      placeholder?: string;
      mono?: boolean;
    } = {},
  ) => {
    const id = `${uid}-${k}`;
    const err = errors[k];
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-semibold">
          {label}
          {opts.required && <span className="text-[#DC2626]"> *</span>}
        </label>
        <input
          id={id}
          name={k}
          type={opts.type ?? "text"}
          value={values[k] as string}
          onChange={set(k)}
          autoComplete={opts.autoComplete}
          inputMode={opts.inputMode}
          placeholder={opts.placeholder}
          aria-invalid={!!err}
          aria-describedby={err ? `${id}-e` : undefined}
          className={`field ${opts.mono ? "pn" : ""}`}
          required={opts.required}
        />
        {err && (
          <p id={`${id}-e`} className="mt-1 text-sm text-[#DC2626]" role="alert">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-label="Quote request form">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("fullName", "Your name", { required: true, autoComplete: "name", placeholder: "Full name" })}
        {field("email", "Business email", {
          required: true,
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          placeholder: "name@company.com",
        })}
        {field("partNumber", "Part number / MPN", { mono: true, placeholder: "e.g. MS21919WDG8" })}
        {field("quantity", "Quantity", { inputMode: "numeric", placeholder: "e.g. 4" })}
      </div>
      <div>
        <label htmlFor={`${uid}-message`} className="mb-1 block text-sm font-semibold">
          Details
        </label>
        <textarea
          id={`${uid}-message`}
          rows={3}
          value={values.message}
          onChange={set("message")}
          placeholder={messageHint}
          className="field"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${uid}-message-e` : undefined}
        />
        {errors.message && (
          <p id={`${uid}-message-e`} className="mt-1 text-xs text-[#DC2626]" role="alert">
            {errors.message}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          {submitLabel}
        </button>
        <p className="text-xs text-muted">
          Opens a pre-filled draft to <span className="pn">{SITE_EMAIL}</span>.
        </p>
      </div>

      {sentUrl && (
        <div role="status" className="rounded-xl border-l-4 border-leaf-700 bg-leaf-50 p-4 text-sm">
          <p className="font-semibold text-leaf-900">Your Gmail draft is ready.</p>
          <p className="mt-1">
            Review it and press Send. If a new tab did not open,{" "}
            <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
              open the draft
              <ExternalLink className="size-3.5" aria-hidden />
            </a>{" "}
            or email{" "}
            <a className="link" href={`mailto:${SITE_EMAIL}`}>
              {SITE_EMAIL}
            </a>{" "}
            directly.
          </p>
        </div>
      )}
    </form>
  );
}
