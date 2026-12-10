"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeQuote } from "@/store";
import { SITE_EMAIL } from "@/lib/site";
import { appLink, buildDraftFromContext, detectPlatform, webLink, type Platform, type Provider } from "@/lib/mail";

const PROVIDERS: { id: Provider; name: string; note: string }[] = [
  { id: "gmail", name: "Gmail", note: "Google Mail" },
  { id: "outlook", name: "Outlook", note: "Microsoft" },
  { id: "yahoo", name: "Yahoo Mail", note: "Yahoo" },
  { id: "default", name: "Default mail app", note: "Your device's mail program" },
];

export function QuoteDialog() {
  const { open, context } = useAppSelector((s) => s.quote);
  const dispatch = useAppDispatch();
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [pageUrl, setPageUrl] = useState<string | undefined>(undefined);

  // The platform is detected from the browser after hydration, so this effect is required.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setPlatform(detectPlatform()), []);
  // Read the URL after hydration so server and first client render produce identical hrefs.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (open) setPageUrl(window.location.href); }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { setCopied(""); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);

  const draft = useMemo(() => buildDraftFromContext({ ...context, url: context.url ?? pageUrl }), [context, pageUrl]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      setCopied("ok");
    } catch {
      const t = document.createElement("textarea");
      t.value = SITE_EMAIL; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      try { setCopied(document.execCommand("copy") ? "ok" : "fail"); } catch { setCopied("fail"); }
      t.remove();
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="quote-dialog-title"
      onClose={() => dispatch(closeQuote())}
      onClick={(e) => { if (e.target === ref.current) dispatch(closeQuote()); }}
      className="m-auto w-[min(34rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-[1.5rem] border border-line bg-white p-0 text-text shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line bg-gradient-to-r from-leaf-50 to-white px-5 py-4 text-ink-900">
        <div>
          <h2 id="quote-dialog-title" className="text-xl sm:text-2xl text-ink-900">Email our sales team</h2>
          <p className="mt-1 text-sm text-muted">
            {context.partNumber || context.productName ? <>Quote request for <span className="pn font-semibold text-leaf-800">{context.partNumber ?? context.productName}</span>.</> : "Send your part number, equipment model and quantity."}
          </p>
        </div>
        <button type="button" onClick={() => dispatch(closeQuote())} className="-mr-2 grid size-11 shrink-0 place-items-center rounded text-ink-700 hover:bg-leaf-100 hover:text-leaf-800" aria-label="Close dialog">
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="text-sm font-semibold">Sales email</p>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input readOnly value={SITE_EMAIL} aria-label="Sales email address" onFocus={(e) => e.currentTarget.select()} className="field pn flex-1 select-all" />
            <button type="button" onClick={copy} className="btn btn-dark sm:w-36">
              {copied === "ok" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied === "ok" ? "Copied" : "Copy email"}
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-1.5 min-h-5 text-sm text-leaf-800">
            {copied === "ok" && "Email address copied to the clipboard."}
            {copied === "fail" && <span className="text-[#a4262c]">Copy was blocked. Select the address above and copy it manually.</span>}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold">Open a draft in your mail service</p>
          <p className="mt-0.5 text-sm text-muted">The draft is addressed to us with a subject and a short template. Web opens in a new tab; App opens the installed app.</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {PROVIDERS.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span><span className="font-semibold">{p.name}</span><span className="block text-xs text-muted">{p.note}</span></span>
                <span className="flex gap-2">
                  {p.id !== "default" && (
                    <a className="btn btn-outline min-h-10! px-3! py-1.5! text-sm" href={webLink(p.id, draft)} target="_blank" rel="noopener noreferrer">
                      Web<span className="sr-only"> version of {p.name}</span>
                    </a>
                  )}
                  <a className="btn btn-outline min-h-10! px-3! py-1.5! text-sm" href={appLink(p.id, draft, platform)}>
                    {p.id === "default" ? "Open" : "App"}<span className="sr-only"> {p.name}</span>
                  </a>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">App links need the app to be installed. If nothing opens, use Web or copy the address above.</p>
        </div>
      </div>
    </dialog>
  );
}
