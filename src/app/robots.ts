import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

// Search and AI crawlers are allowed. Only the JSON API is disallowed; CSS, JS and images stay crawlable.
// To opt out of AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended), move them to a disallow rule.
const AGENTS = ["*", "Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot", "Applebot-Extended"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: AGENTS.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/","/seo-details"] })),
    sitemap: abs("/sitemap.xml"),
    host: abs("/"),
  };
}
