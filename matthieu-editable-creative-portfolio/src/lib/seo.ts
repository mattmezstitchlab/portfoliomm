import type { Data, Work } from "@/lib/portfolio";

const DEFAULT_SITE_ORIGIN = "https://portfolio.lemondeaime.com";

export function siteOrigin(): string {
  try {
    const env = import.meta.env as Record<string, string | undefined>;
    const configured =
      env["VITE_SITE_URL"] ||
      (typeof process !== "undefined" ? process.env["SITE_URL"] : undefined) ||
      DEFAULT_SITE_ORIGIN;
    const url = new URL(configured);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return DEFAULT_SITE_ORIGIN;
    }
    return url.origin;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

export function siteUrl(path: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, siteOrigin()).href;
}

function imageUrl(value: string | undefined): string | null {
  if (!value?.trim() || value.trim().startsWith("data:")) return null;
  try {
    const url = new URL(value.trim(), siteOrigin());
    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

function cleanDescription(value: string, fallback: string): string {
  const text = value.replace(/\s+/g, " ").trim() || fallback;
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).trimEnd()}…`;
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export type ProjectSeo = {
  title: string;
  description: string;
  url: string;
  image: string | null;
  imageAlt: string;
  work: Work | null;
};

export function projectSeo(slug: string, content: Data): ProjectSeo {
  const legacyIndex = /^\d+$/.test(slug) ? Number(slug) : -1;
  const work =
    content.works.find((item) => item.slug === slug) ??
    (legacyIndex >= 0 ? content.works[legacyIndex] : undefined) ??
    null;
  const title = work?.title.trim() || titleFromSlug(slug) || "Projet";
  const descriptionSource = work
    ? [work.description, work.challenge, work.approach, work.result]
        .filter(Boolean)
        .join(" ")
    : `Étude de cas ${title} — portfolio de Matthieu Laurent Lecointre.`;
  const canonicalSlug = work?.slug ?? slug;

  return {
    title,
    description: cleanDescription(
      descriptionSource,
      `Étude de cas ${title} — portfolio de Matthieu Laurent Lecointre.`,
    ),
    url: siteUrl(`/projets/${encodeURIComponent(canonicalSlug)}`),
    image: imageUrl(work?.image),
    imageAlt: work?.imageAlt || title,
    work,
  };
}

export function homeSeo(content: Data) {
  const description = cleanDescription(
    [content.about, content.intro, content.introMuted]
      .filter(Boolean)
      .join(" "),
    "Portfolio de Matthieu Laurent Lecointre, directeur artistique.",
  );
  return {
    title: `${content.name.replace(/\n/g, " ").trim()} — ${content.role}`,
    description,
    url: siteUrl("/"),
    image: imageUrl(content.works[0]?.image),
    imageAlt:
      content.works[0]?.imageAlt || content.works[0]?.title || content.name,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(content: Data): string {
  const urls = [
    siteUrl("/"),
    ...content.works.map((work) =>
      siteUrl(`/projets/${encodeURIComponent(work.slug)}`),
    ),
  ];
  const uniqueUrls = [...new Set(urls)];
  const entries = uniqueUrls
    .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    "</urlset>",
    "",
  ].join("\n");
}
