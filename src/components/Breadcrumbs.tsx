import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Crumb } from "@/lib/schema";

export function Breadcrumbs({ crumbs, light = false }: { crumbs: Crumb[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[0.82rem] ${light ? "text-ink-200" : "text-muted"}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={`font-semibold ${light ? "text-white" : "text-ink-800"}`}>{c.name}</span>
              ) : (
                <Link
                  href={c.path}
                  className={`rounded transition-colors hover:underline hover:decoration-current hover:underline-offset-4 ${
                    light ? "hover:text-white" : "hover:text-leaf-700"
                  }`}
                >
                  {c.name}
                </Link>
              )}
              {!last && <ChevronRight className="size-3.5 opacity-50" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
