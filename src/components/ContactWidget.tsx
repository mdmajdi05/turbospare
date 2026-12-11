"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Mail, MessageCircle, Phone, PhoneCall, Sparkles, X, Zap } from "lucide-react";

/**
 * Replace these placeholders with the real contact details, either here
 * or through .env.local:
 *   NEXT_PUBLIC_CONTACT_PHONE=+1 713 000 0000
 *   NEXT_PUBLIC_CONTACT_WHATSAPP=17130000000      (digits only, with country code)
 *   NEXT_PUBLIC_CONTACT_EMAIL=sales@your-domain.com
 */
const CONTACT = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+1 000 000 0000",
  whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "10000000000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "sales@your-domain.com",
};

const digits = (v: string) => v.replace(/\D/g, "");

/* ------------------------------------------------------------------ */
/* Contact options: Call, WhatsApp, Email only        */
/* ------------------------------------------------------------------ */
const ACTIONS = [
  {
    key: "call",
    label: "Call sales",
    detail: CONTACT.phone,
    href: `tel:+${digits(CONTACT.phone)}`,
    Icon: Phone,
    external: false,
  },
  {
    key: "whatsapp",
    label: "Message on WhatsApp",
    detail: "Send a part number or photo",
    href: `https://wa.me/${digits(CONTACT.whatsapp)}?text=${encodeURIComponent(
      "Hello Turbospare, I would like a quotation for part number: ",
    )}`,
    Icon: MessageCircle,
    external: true,
  },
  {
    key: "email",
    label: "Email sales",
    detail: CONTACT.email,
    href: `mailto:${CONTACT.email}?subject=${encodeURIComponent("Quotation request")}&body=${encodeURIComponent(
      "Part number:\nEquipment / model:\nQuantity:\nCondition required:\nDelivery location:\n",
    )}`,
    Icon: Mail,
    external: false,
  },
] as const;

/* ------------------------------------------------------------------ */
/* Chatbot content (edit freely)                                       */
/* ------------------------------------------------------------------ */
type ChatLink = { href: string; label: string };
type Reply = { text: string; link?: ChatLink; opensContact?: boolean };
type QA = {
  id: string;
  emoji: string;
  label: string;
  chip: boolean; // shown as a quick-reply button
  keywords: string[]; // used to match typed questions
  reply: Reply;
};
type Msg = { id: number; from: "bot" | "user"; text: string; at: number; link?: ChatLink; opensContact?: boolean };

const GREETING = "Hello! 👋 Welcome to Turbospare. I am the parts assistant. How can I help you today?";

const QA_LIST: QA[] = [
  {
    id: "search",
    emoji: "🔍",
    label: "Search Parts",
    chip: true,
    keywords: ["search", "find a part", "look for", "catalogue", "catalog", "part number", "nsn", "listing"],
    reply: {
      text: "Enter a part number or NSN in the catalogue search. A listing identifies a part number; it does not show stock or price. If your part is not listed, send the number anyway, because sourcing often starts with a request.",
      link: { href: "/products", label: "Search the catalogue" },
    },
  },
  {
    id: "quote",
    emoji: "📋",
    label: "Request Quote",
    chip: true,
    keywords: ["quote", "quotation", "rfq", "order", "buy", "purchase", "how do i get"],
    reply: {
      text: "Send the part number, equipment model, quantity, condition and any documents you need. We check sourcing and reply with a written quotation. There is no cart and no listed price, because each part is quoted individually.",
      link: { href: "/contact", label: "Request a quote" },
    },
  },
  {
    id: "contact",
    emoji: "📞",
    label: "Contact Info",
    chip: true,
    keywords: ["contact", "phone", "call", "whatsapp", "email", "reach", "person", "human", "sales", "talk", "address", "office"],
    reply: {
      text: `Our sales office is in Houston, Texas. Call ${CONTACT.phone}, message us on WhatsApp or email ${CONTACT.email}.`,
      opensContact: true,
    },
  },
  {
    id: "documents",
    emoji: "📄",
    label: "Documentation",
    chip: true,
    keywords: ["document", "certificate", "certification", "traceability", "release", "conformance", "test record", "paperwork"],
    reply: {
      text: "Condition and documents are stated in every quotation. If you need a release certificate, test record or traceability file, say so in your request and we confirm what is available before you commit.",
      link: { href: "/quality-compliance", label: "Quality and compliance" },
    },
  },
  {
    id: "shipping",
    emoji: "🚚",
    label: "Shipping Info",
    chip: true,
    keywords: ["ship", "shipping", "delivery", "export", "freight", "international", "worldwide", "courier"],
    reply: {
      text: "We quote for buyers around the world from our Houston office. Shipping method, export documents and any export-control steps are agreed for each order and depend on the part and destination.",
    },
  },
  {
    id: "urgent",
    emoji: "⚡",
    label: "Urgent Requirement",
    chip: true,
    keywords: ["urgent", "asap", "aog", "emergency", "rush", "immediately", "quickly", "deadline"],
    reply: {
      text: "For an urgent need, call or message us on WhatsApp. Give the part number, quantity, delivery location and your need-by date, so sourcing can be checked against it.",
      opensContact: true,
    },
  },
  {
    id: "details",
    emoji: "📝",
    label: "Details needed for a quote",
    chip: false,
    keywords: ["details", "information", "what do you need", "what you need", "required"],
    reply: {
      text: "The manufacturer part number, including any dash number, matters most. Also send the equipment it is for, the quantity, the condition you accept (new, overhauled, serviceable) and the documents you require. An NSN, CAGE code or drawing number also works.",
      link: { href: "/blog/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts", label: "Read the RFQ checklist" },
    },
  },
  {
    id: "price",
    emoji: "💲",
    label: "Prices and stock",
    chip: false,
    keywords: ["price", "pricing", "cost", "how much", "stock", "availability", "available"],
    reply: {
      text: "Listings do not show price or stock. Price, lead time and terms are given in your written quotation.",
    },
  },
  {
    id: "rare",
    emoji: "💎",
    label: "Rare parts",
    chip: false,
    keywords: ["rare", "obsolete", "hot stock", "hard to find", "discontinued", "no longer"],
    reply: {
      text: "Send us the number. Our Hot Stock list covers excess, odd-lot and short-supply inventory, and sourcing often starts with a request rather than a listing.",
      link: { href: "/products/hot-stock", label: "Browse Hot Stock" },
    },
  },
  {
    id: "platforms",
    emoji: "✈️",
    label: "Engines covered",
    chip: false,
    keywords: ["engine", "platform", "aircraft", "turbine", "airframe"],
    reply: {
      text: "Requests are organised by category, covering engine platforms alongside airframe and industrial gas turbine parts. Each category page explains how to frame a request for that engine family.",
      link: { href: "/categories", label: "View categories" },
    },
  },
];

const FALLBACK: Reply = {
  text: "I do not have a ready answer for that. Pick a topic below, or contact our sales team and they will reply in writing.",
  opensContact: true,
};
const HELLO: Reply = { text: "Hello! Choose a topic below or type your question." };

function findReply(input: string): Reply {
  const q = input.toLowerCase().trim();
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q) && q.split(/\s+/).length <= 3) return HELLO;
  let best: QA | null = null;
  let bestScore = 0;
  for (const qa of QA_LIST) {
    const score = qa.keywords.filter((k) => q.includes(k)).length;
    if (score > bestScore) {
      best = qa;
      bestScore = score;
    }
  }
  return best ? best.reply : FALLBACK;
}

const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

type Panel = "contact" | "chat" | null;

export function ContactWidget() {
  const [panel, setPanel] = useState<Panel>(null);
  const [messages, setMessages] = useState<Msg[]>([{ id: 0, from: "bot", text: GREETING, at: Date.now() }]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const contactBtnRef = useRef<HTMLButtonElement>(null);
  const chatBtnRef = useRef<HTMLButtonElement>(null);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contactPanelId = useId();
  const chatPanelId = useId();

  const closePanel = () => {
    const was = panel;
    setPanel(null);
    (was === "chat" ? chatBtnRef : contactBtnRef).current?.focus();
  };

  // Escape and outside click close the open panel; focus moves into it on open.
  useEffect(() => {
    if (!panel) return;
    if (panel === "chat") inputRef.current?.focus();
    else panelRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        (panel === "chat" ? chatBtnRef : contactBtnRef).current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panel]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, panel]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const send = (text: string, reply: Reply) => {
    if (typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text, at: Date.now() }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: "bot", at: Date.now(), ...reply }]);
      setTyping(false);
    }, 600);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft("");
    send(text, findReply(text));
  };

  return (
    <div
      ref={rootRef}
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      {/* ================= Contact popup: Call, WhatsApp, Email only ================= */}
      {panel === "contact" && (
        <div
          ref={panelRef}
          id={contactPanelId}
          role="dialog"
          aria-label="Contact Turbospare sales"
          className="animate-scale-in w-[min(92vw,20rem)] origin-bottom-right rounded-panel border border-line bg-[var(--surface-card)] p-2 shadow-card-hover"
        >
          <ul className="grid gap-1">
            {ACTIONS.map(({ key, label, detail, href, Icon, external }) => (
              <li key={key}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-leaf-50"
                >
                  <span className="icon-tile !size-10 !rounded-xl">
                    <Icon className="size-5" strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[var(--color-text)]">{label}</span>
                    <span className="block truncate text-xs text-muted">{detail}</span>
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-leaf-700"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ================= Chat window ================= */}
      {panel === "chat" && (
        <div
          ref={panelRef}
          id={chatPanelId}
          role="dialog"
          aria-label="Turbospare parts assistant"
          className="animate-scale-in flex h-[min(40rem,calc(100dvh-13rem))] w-[min(94vw,25rem)] origin-bottom-right flex-col overflow-hidden rounded-[1.75rem] border border-line bg-[var(--surface-card)] shadow-card-hover"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 bg-gradient-to-r from-leaf-800 via-leaf-700 to-leaf-600 px-5 py-4 text-white">
            <Image src="/chatbot-robot.png" alt="" width={56} height={57} className="h-14 w-auto shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 font-display text-lg font-extrabold leading-tight">
                Turbospare Bot
                <Sparkles className="size-4 text-signal" aria-hidden />
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white/90">
                <span className="size-2 rounded-full bg-signal shadow-[0_0_8px_var(--color-signal)]" aria-hidden />
                Online · Parts Assistant
              </p>
            </div>
            <button
              type="button"
              onClick={closePanel}
              className="grid size-10 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              aria-label="Close chat"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="drawer-scroll flex flex-1 flex-col gap-3 overflow-y-auto bg-gradient-to-b from-[var(--surface-card)] to-leaf-50 p-4"
          >
            {messages.map((m) =>
              m.from === "bot" ? (
                <div key={m.id} className="flex items-start gap-2">
                  <Image src="/chatbot-robot.png" alt="" width={40} height={41} className="mt-1 h-10 w-auto shrink-0" />
                  <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-line bg-[var(--surface-card)] px-4 py-3 text-[0.92rem] leading-relaxed text-[var(--color-text)] shadow-card">
                    <p>{m.text}</p>
                    {m.link && (
                      <Link
                        href={m.link.href}
                        onClick={() => setPanel(null)}
                        className="link mt-2 inline-flex items-center gap-1 text-sm font-semibold"
                      >
                        {m.link.label}
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </Link>
                    )}
                    {m.opensContact && (
                      <button
                        type="button"
                        onClick={() => setPanel("contact")}
                        className="btn btn-primary mt-3 !min-h-9 !px-3 !py-1.5 !text-xs"
                      >
                        Open contact options
                      </button>
                    )}
                    <p className="mt-2 text-[0.68rem] font-semibold text-muted">{fmtTime(m.at)}</p>
                  </div>
                </div>
              ) : (
                <div
                  key={m.id}
                  className="max-w-[85%] self-end rounded-2xl rounded-tr-md bg-gradient-to-br from-leaf-600 to-leaf-800 px-4 py-3 text-[0.92rem] leading-relaxed text-white shadow-card"
                >
                  <p>{m.text}</p>
                  <p className="mt-1.5 text-right text-[0.68rem] font-semibold text-white/80">{fmtTime(m.at)}</p>
                </div>
              ),
            )}

            {typing && (
              <div className="flex items-start gap-2" aria-label="Assistant is typing">
                <Image src="/chatbot-robot.png" alt="" width={40} height={41} className="mt-1 h-10 w-auto shrink-0" />
                <div className="rounded-2xl rounded-tl-md border border-line bg-[var(--surface-card)] px-4 py-4 shadow-card">
                  <span className="flex gap-1 motion-safe:animate-pulse" aria-hidden>
                    <span className="size-1.5 rounded-full bg-muted" />
                    <span className="size-1.5 rounded-full bg-muted" />
                    <span className="size-1.5 rounded-full bg-muted" />
                  </span>
                </div>
              </div>
            )}

            {/* Quick replies */}
            <ul className="flex flex-wrap gap-2 pl-12" aria-label="Quick replies">
              {QA_LIST.filter((q) => q.chip).map((q) => (
                <li key={q.id}>
                  <button
                    type="button"
                    disabled={typing}
                    onClick={() => send(q.label, q.reply)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-leaf-200 bg-leaf-50 px-3.5 py-2 text-[0.8rem] font-semibold text-leaf-800 shadow-sm transition-colors hover:border-leaf-600 hover:bg-leaf-100 disabled:cursor-not-allowed disabled:opacity-50 dark:text-leaf-200"
                  >
                    <span aria-hidden>{q.emoji}</span>
                    {q.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer and input */}
          <p className="flex shrink-0 items-center justify-center gap-1.5 border-t border-line py-2 text-[0.68rem] font-semibold text-muted">
            <Zap className="size-3" aria-hidden />
            Powered by <span className="font-extrabold text-leaf-700 dark:text-leaf-200">Turbospare</span>
          </p>
          <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 px-4 pb-4">
            <label htmlFor={`${chatPanelId}-q`} className="sr-only">
              Ask a question
            </label>
            <input
              ref={inputRef}
              id={`${chatPanelId}-q`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask me anything..."
              autoComplete="off"
              maxLength={200}
              className="field !rounded-2xl !border-leaf-200 !bg-leaf-50 text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              aria-label="Send message"
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-leaf-600 to-leaf-800 text-white shadow-card transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="size-5" aria-hidden />
            </button>
          </form>
        </div>
      )}

      {/* ================= Launchers ================= */}
      <div className="flex flex-col items-end gap-3">
        {/* Contact icon */}
        <button
          ref={contactBtnRef}
          type="button"
          onClick={() => setPanel((p) => (p === "contact" ? null : "contact"))}
          aria-expanded={panel === "contact"}
          aria-controls={panel === "contact" ? contactPanelId : undefined}
          aria-label={panel === "contact" ? "Close contact options" : "Contact us: call, WhatsApp or email"}
          className="group flex items-center gap-3"
        >
          <span className="hidden rounded-full border border-line bg-[var(--surface-card)] px-4 py-2 text-sm font-bold text-[var(--color-text)] shadow-card sm:inline-block">
            Contact us
          </span>
          <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-leaf-500 to-leaf-700 text-white shadow-card-hover ring-4 ring-white transition-transform duration-200 group-hover:scale-105 dark:ring-ink-700">
            {panel === "contact" ? <X className="size-6" aria-hidden /> : <PhoneCall className="size-6" aria-hidden />}
          </span>
        </button>

        {/* Chatbot image */}
        <button
          ref={chatBtnRef}
          type="button"
          onClick={() => setPanel((p) => (p === "chat" ? null : "chat"))}
          aria-expanded={panel === "chat"}
          aria-controls={panel === "chat" ? chatPanelId : undefined}
          aria-label={panel === "chat" ? "Close chat" : "Open chat assistant"}
          className="group flex items-center gap-3"
        >
          <span className="hidden rounded-full border border-line bg-[var(--surface-card)] px-4 py-2 text-sm font-bold text-[var(--color-text)] shadow-card sm:inline-block">
            Chat with us
          </span>
          <span className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-ink-800 to-ink-950 shadow-card-hover ring-4 ring-white transition-transform duration-200 group-hover:scale-105 dark:ring-ink-700">
            {panel === "chat" ? (
              <X className="size-7 text-white" aria-hidden />
            ) : (
              <Image src="/chatbot-robot.png" alt="" width={48} height={49} className="h-12 w-auto" />
            )}
          </span>
        </button>
      </div>
    </div>
  );
}