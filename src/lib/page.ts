import { fitDescription, fitTitle, pageMetadata } from "./seo";

/** One-call metadata helper: fits title to 50–60 chars and description to 150–160 chars. */
export function meta(path: string, title: string, description: string, opts: { tails?: string[]; extras?: string[]; noindex?: boolean; type?: "website" | "article"; publishedTime?: string; modifiedTime?: string } = {}) {
  return pageMetadata({
    title: fitTitle(title, opts.tails ?? [" | Turbospare", " – Request a Quote", " Supplier"]),
    description: fitDescription(description, opts.extras),
    path, noindex: opts.noindex, type: opts.type, publishedTime: opts.publishedTime, modifiedTime: opts.modifiedTime,
  });
}
