import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/types";

/** Accessible accordion built on native <details>/<summary>: keyboard operable, works without JavaScript, answers stay in the HTML. */
export function FaqSection({ faqs, title = "Frequently asked questions", id = "faq" }: { faqs: Faq[]; title?: string; id?: string }) {
  return (
    <section aria-labelledby={`${id}-h`} className="section border-t border-line bg-white">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <p className="eyebrow mb-2">Answers</p>
          <h2 id={`${id}-h`}>{title}</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-muted">Straight answers to what buyers ask before they send a request.</p>
        </div>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          {faqs.map((f, i) => (
            <details key={f.q} name={id} className="group px-5 transition-colors open:bg-ink-50/40 hover:bg-ink-50/40" {...(i === 0 ? { open: true } : {})}>
              <summary className="flex min-h-12 items-start justify-between gap-4 py-4 text-left">
                <h3 className="font-sans text-base font-semibold leading-snug sm:text-[1.05rem]">{f.q}</h3>
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line bg-white text-leaf-700 transition-colors group-open:border-leaf-500 group-open:bg-leaf-50">
                  <ChevronDown className="chev size-4 transition-transform duration-200" aria-hidden />
                </span>
              </summary>
              <p className="max-w-[70ch] pb-5 pr-10 leading-relaxed text-text/90">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
