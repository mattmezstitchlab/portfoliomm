import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isVerifiedOwner } from "@/lib/owner";
import { savePortfolioOnServer } from "@/lib/portfolio-actions";

export type FrameDevice = "desktop" | "tablet" | "mobile" | "custom";

/** Aperçu web affiché dans un cadre de terminal, avec un cadrage sauvegardé. */
export type WebsiteFrame = {
  id: string;
  title: string;
  url: string;
  device: FrameDevice;
  viewportWidth: number;
  viewportHeight: number;
  zoom: number;
  panX: number;
  panY: number;
};

export type ProjectVideo = {
  id: string;
  title: string;
  url: string;
  poster: string;
};

export type Work = {
  title: string;
  slug: string;
  category: string;
  year: string;
  client: string;
  projectRole: string;
  challenge: string;
  approach: string;
  result: string;
  image: string;
  imageAlt: string;
  description: string;
  gallery: string[];
  galleryAlt: string[];
  frames: WebsiteFrame[];
  videos: ProjectVideo[];
};
export type LinkItem = { label: string; url: string };
export type Data = {
  name: string;
  brand: string;
  role: string;
  intro: string;
  introMuted: string;
  about: string;
  email: string;
  links: LinkItem[];
  works: Work[];
};

export const u = (id: string) =>
  `https://images.unsplash.com/${id}?w=1400&q=80&auto=format&fit=crop`;

export function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "projet"
  );
}

export function uniqueSlug(value: string, existing: Iterable<string>): string {
  const base = slugify(value);
  const used = new Set(existing);
  let slug = base;
  let suffix = 2;
  while (used.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export const emptyWork = (over: Partial<Work> = {}): Work => ({
  title: "Nouveau projet",
  slug: slugify(over.title ?? "Nouveau projet"),
  category: "Catégorie",
  year: String(new Date().getFullYear()),
  client: "",
  projectRole: "",
  challenge: "",
  approach: "",
  result: "",
  image: "",
  imageAlt: over.title ?? "Visuel du projet",
  description:
    "Décrivez ici le projet : le contexte, votre rôle, la démarche et le résultat.",
  gallery: [],
  galleryAlt: [],
  frames: [],
  videos: [],
  ...over,
});

let frameSequence = 0;
let videoSequence = 0;

export const emptyProjectVideo = (
  over: Partial<ProjectVideo> = {},
): ProjectVideo => ({
  id: `video-${Date.now().toString(36)}-${(++videoSequence).toString(36)}`,
  title: "Film du projet",
  url: "",
  poster: "",
  ...over,
});

export const emptyWebsiteFrame = (
  over: Partial<WebsiteFrame> = {},
): WebsiteFrame => ({
  id: `web-${Date.now().toString(36)}-${(++frameSequence).toString(36)}`,
  title: "Aperçu du site",
  url: "",
  device: "desktop",
  viewportWidth: 1440,
  viewportHeight: 900,
  zoom: 1,
  panX: 0,
  panY: 0,
  ...over,
});

// Replace only the original stock images; keep owner-uploaded media intact.
const DEMO_VISUALS: Record<string, { slug: string; alt: string }> = {
  "photo-1618005182384-a83a8bd57fbe": { slug: "lumen", alt: "Maquette de démonstration web — objets & luminaire, versions ordinateur et mobile" },
  "photo-1605721911519-3dfeb3be25e7": { slug: "atelier-nord", alt: "Maquette de démonstration web — architecture & habitat, versions ordinateur et mobile" },
  "photo-1541701494587-cb58502866ab": { slug: "mode", alt: "Maquette de démonstration web — mode & création, versions ordinateur et mobile" },
  "photo-1620641788421-7a1c342ea42e": { slug: "forme", alt: "Maquette de démonstration web — bien-être & e-commerce, versions ordinateur et mobile" },
  "photo-1557672172-298e090bd0f1": { slug: "silence", alt: "Maquette de démonstration web — hôtellerie & tourisme, versions ordinateur et mobile" },
  "photo-1550684376-efcbd6e3f031": { slug: "echo", alt: "Maquette de démonstration web — culture & média, versions ordinateur et mobile" },
};

const demoImage = (slug: string) => `/portfolio-concepts/${slug}.svg`;

const w = (title: string, category: string, year: string, id: string): Work => {
  const demo = DEMO_VISUALS[id];
  return emptyWork({ title, category, year, image: demo ? demoImage(demo.slug) : u(id), imageAlt: demo?.alt ?? title });
};

function replaceOriginalStockImage(work: Work): Work {
  for (const [id, demo] of Object.entries(DEMO_VISUALS)) {
    if (work.slug === demo.slug && work.image === u(id)) {
      return { ...work, image: demoImage(demo.slug), imageAlt: demo.alt };
    }
  }
  return work;
}

export const DEFAULT: Data = {
  name: "Matthieu Laurent\nLecointre",
  brand: "M. L. Lecointre°",
  role: "Directeur artistique",
  intro: "Je suis Matthieu — directeur artistique",
  introMuted:
    "qui façonne des images et des marques sensibles, précises et humaines.",
  about:
    "Basé en France, je travaille sur l'identité visuelle, la photographie et la direction créative pour des marques culturelles et indépendantes.",
  email: "contact@matthieu-lecointre.fr",
  links: [
    { label: "LinkedIn", url: "https://linkedin.com" },
    { label: "Instagram", url: "https://instagram.com" },
  ],
  works: [
    w("Lumen", "Identité", "2026", "photo-1618005182384-a83a8bd57fbe"),
    w(
      "Atelier Nord",
      "Direction artistique",
      "2025",
      "photo-1605721911519-3dfeb3be25e7",
    ),
    w("Mode", "Campagne", "2025", "photo-1541701494587-cb58502866ab"),
    w("Forme", "Packaging", "2024", "photo-1620641788421-7a1c342ea42e"),
    w("Silence", "Photographie", "2024", "photo-1557672172-298e090bd0f1"),
    w("Écho", "Édition", "2023", "photo-1550684376-efcbd6e3f031"),
  ],
};

export const FRAME_VIEWPORTS: Record<
  FrameDevice,
  { width: number; height: number }
> = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
  custom: { width: 1280, height: 800 },
};

function normalizeWebsiteFrame(raw: unknown, index: number): WebsiteFrame {
  const value =
    raw && typeof raw === "object" ? (raw as Partial<WebsiteFrame>) : {};
  const device: FrameDevice =
    value.device === "tablet" ||
    value.device === "mobile" ||
    value.device === "custom"
      ? value.device
      : "desktop";
  const viewport = FRAME_VIEWPORTS[device];
  const numberInRange = (
    candidate: unknown,
    fallback: number,
    min: number,
    max: number,
  ) => {
    const number = Number(candidate);
    return Number.isFinite(number)
      ? Math.round(Math.max(min, Math.min(max, number)))
      : fallback;
  };
  const decimalInRange = (
    candidate: unknown,
    fallback: number,
    min: number,
    max: number,
  ) => {
    const number = Number(candidate);
    return Number.isFinite(number)
      ? Math.max(min, Math.min(max, number))
      : fallback;
  };

  return {
    id:
      typeof value.id === "string" && value.id.trim()
        ? value.id
        : `legacy-frame-${index}`,
    title: String(value.title ?? "Aperçu du site"),
    url: String(value.url ?? ""),
    device,
    viewportWidth: numberInRange(
      value.viewportWidth,
      viewport.width,
      320,
      2560,
    ),
    viewportHeight: numberInRange(
      value.viewportHeight,
      viewport.height,
      240,
      3000,
    ),
    zoom: decimalInRange(value.zoom, 1, 0.75, 2.5),
    panX: decimalInRange(value.panX, 0, -50, 50),
    panY: decimalInRange(value.panY, 0, -50, 50),
  };
}

/* -------------------------------------------------------------------------- */
/*  Stockage : Lovable Cloud (Supabase) si configuré, sinon navigateur local   */
/* -------------------------------------------------------------------------- */

export type StorageMode = "cloud" | "local";

const readEnv = (key: string): string | undefined => {
  try {
    const fromVite = (import.meta.env as Record<string, string | undefined>)[
      `VITE_${key}`
    ];
    if (fromVite) return fromVite;
  } catch {
    /* import.meta.env absent (tests, vieux runtime) */
  }
  try {
    return typeof process !== "undefined" ? process.env[key] : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Le site fonctionne sans Lovable Cloud : dans ce cas toute l'édition est
 * enregistrée dans le navigateur (localStorage), ce qui permet de prévisualiser
 * et de remplir le portfolio immédiatement. Dès que les variables Supabase sont
 * présentes (déploiement Lovable), l'édition repasse sur le cloud, partagée
 * entre tous les appareils.
 */
export function storageMode(): StorageMode {
  return readEnv("SUPABASE_URL") && readEnv("SUPABASE_PUBLISHABLE_KEY")
    ? "cloud"
    : "local";
}

export const LOCAL_OWNER = "local-owner";
export const LOCAL_KEY = "mm-portfolio:content:v1";
export const CLOUD_FALLBACK_KEY = "mm-portfolio:cloud-fallback:v1";

export function mergeContent(raw: unknown): Data {
  const c = (raw && typeof raw === "object" ? raw : {}) as Partial<Data>;
  return {
    ...DEFAULT,
    ...c,
    name: typeof c.name === "string" && c.name.trim() ? c.name : DEFAULT.name,
    brand:
      typeof c.brand === "string" && c.brand.trim() ? c.brand : DEFAULT.brand,
    links:
      Array.isArray(c.links) && c.links.length
        ? c.links.map((l) => ({
            label: String(l?.label ?? ""),
            url: String(l?.url ?? ""),
          }))
        : DEFAULT.links,
    works: (() => {
      const usedSlugs = new Set<string>();
      return (Array.isArray(c.works) ? c.works : DEFAULT.works).map(
        (x, index) => {
          const baseWork = { ...emptyWork(), ...x };
          const gallery = Array.isArray(x?.gallery)
            ? x.gallery.map((image) => String(image ?? ""))
            : [];
          const suppliedGalleryAlt = Array.isArray(x?.galleryAlt)
            ? x.galleryAlt
            : [];
          const videos = Array.isArray(x?.videos)
            ? x.videos.map((video, videoIndex) => {
                const value =
                  video && typeof video === "object"
                    ? (video as Partial<ProjectVideo>)
                    : {};
                return emptyProjectVideo({
                  id:
                    typeof value.id === "string" && value.id.trim()
                      ? value.id
                      : `legacy-video-${index}-${videoIndex}`,
                  title: String(value.title ?? "Film du projet"),
                  url: String(value.url ?? ""),
                  poster: String(value.poster ?? ""),
                });
              })
            : [];
          const baseSlug = slugify(
            typeof x?.slug === "string" && x.slug.trim()
              ? x.slug
              : String(baseWork.title ?? `projet-${index + 1}`),
          );
          let slug = baseSlug;
          let suffix = 2;
          while (usedSlugs.has(slug)) {
            slug = `${baseSlug}-${suffix}`;
            suffix += 1;
          }
          usedSlugs.add(slug);

          return replaceOriginalStockImage({
            ...baseWork,
            slug,
            imageAlt: String(
              x?.imageAlt ?? baseWork.title ?? "Visuel du projet",
            ),
            gallery,
            galleryAlt: gallery.map((_, galleryIndex) =>
              String(
                suppliedGalleryAlt[galleryIndex] ??
                  `${baseWork.title ?? "Projet"} — image ${galleryIndex + 1}`,
              ),
            ),
            frames: Array.isArray(x?.frames)
              ? x.frames.map((frame, frameIndex) =>
                  normalizeWebsiteFrame(frame, frameIndex),
                )
              : [],
            videos,
          });
        },
      );
    })(),
  };
}

export function readLocal(): Data {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return DEFAULT;
    return mergeContent(JSON.parse(raw));
  } catch {
    return DEFAULT;
  }
}

export function writeLocal(content: Data): void {
  if (typeof window === "undefined")
    throw new Error("Le navigateur n'est pas disponible");
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(content));
}

export function readCloudFallback(): {
  content: Data;
  message: string;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLOUD_FALLBACK_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as { content?: unknown; message?: unknown };
    if (!value || typeof value !== "object" || !value.content) return null;
    return {
      content: mergeContent(value.content),
      message:
        typeof value.message === "string" && value.message.trim()
          ? value.message
          : "Le stockage partagé est indisponible.",
    };
  } catch {
    return null;
  }
}

export function writeCloudFallback(content: Data, message: string): void {
  if (typeof window === "undefined")
    throw new Error("Le navigateur n'est pas disponible");
  window.localStorage.setItem(
    CLOUD_FALLBACK_KEY,
    JSON.stringify({ content, message, savedAt: new Date().toISOString() }),
  );
}

export function clearCloudFallback(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CLOUD_FALLBACK_KEY);
}

export const portfolioKey = ["portfolio"] as const;

export type PortfolioSnapshot = {
  mode: StorageMode;
  ownerId: string | null;
  content: Data;
  /** Renseigné quand le cloud est configuré mais injoignable. */
  cloudError: string | null;
};

export async function loadPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const mode = storageMode();
  if (mode === "local") {
    return {
      mode,
      ownerId: LOCAL_OWNER,
      content: readLocal(),
      cloudError: null,
    };
  }

  try {
    const { data, error } = await supabase
      .from("portfolio")
      .select("owner_id, content")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;

    const fallback = readCloudFallback();
    if (fallback) {
      return {
        mode: "local",
        ownerId: LOCAL_OWNER,
        content: fallback.content,
        cloudError: fallback.message,
      };
    }

    return {
      mode,
      ownerId: data?.owner_id ?? null,
      content: mergeContent(data?.content),
      cloudError: null,
    };
  } catch (error) {
    const fallback = readCloudFallback();
    return {
      mode: "local",
      ownerId: LOCAL_OWNER,
      content: fallback?.content ?? readLocal(),
      cloudError:
        fallback?.message ??
        (error instanceof Error ? error.message : "Cloud indisponible"),
    };
  }
}

/** Données publiques lues par les métadonnées et le sitemap côté serveur. */
export async function getPublishedContent(): Promise<Data> {
  return (await loadPortfolioSnapshot()).content;
}

export function usePortfolio() {
  return useQuery<PortfolioSnapshot>({
    queryKey: [...portfolioKey, storageMode()],
    queryFn: loadPortfolioSnapshot,
  });
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const mode = storageMode();
  useEffect(() => {
    if (mode !== "cloud") return;
    let cancelled = false;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!cancelled) setSession(data.session);
      })
      .catch(() => {
        if (!cancelled) setSession(null);
      });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [mode]);
  return mode === "cloud" ? session : null;
}

export function useCanEdit() {
  const session = useSession();
  const { data } = usePortfolio();
  // Le mode est déterminable avant la résolution asynchrone du query :
  // retourner le même droit d’édition en SSR et à l’hydratation évite un
  // placeholder « Lecture seule » transitoire en mode navigateur.
  if (!data) return storageMode() === "local";
  if (data.mode === "local" && !data.cloudError) return true;
  if (!session || !isVerifiedOwner(session.user)) return false;
  return (
    data.mode === "local" ||
    data.ownerId === null ||
    data.ownerId === session.user.id
  );
}

export type SaveResult = {
  mode: StorageMode;
  warning?: string;
};

export function useSave() {
  const qc = useQueryClient();
  return async (content: Data): Promise<SaveResult> => {
    const configuredMode = storageMode();
    const queryKey = [...portfolioKey, configuredMode];

    if (configuredMode === "local") {
      writeLocal(content);
      await qc.invalidateQueries({ queryKey: portfolioKey });
      return { mode: "local" };
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!isVerifiedOwner(sessionData.session?.user)) {
      throw new Error(
        "Seule la session Google vérifiée du propriétaire peut enregistrer.",
      );
    }

    try {
      await savePortfolioOnServer({ data: content });
      clearCloudFallback();
      await qc.invalidateQueries({ queryKey: portfolioKey });
      return { mode: "cloud" };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Cloud indisponible";
      if (/OWNER_ACCESS_DENIED|Unauthorized|invalid token/i.test(message)) {
        throw new Error(
          "La session propriétaire n’est plus valide. Reconnectez-vous avec Google.",
        );
      }

      const warning =
        "Le cloud n’a pas confirmé l’enregistrement : cette copie reste uniquement dans ce navigateur.";
      try {
        writeCloudFallback(content, warning);
      } catch {
        throw new Error(
          "Le cloud est indisponible et la mémoire de ce navigateur est pleine : les modifications n’ont pas été sauvegardées.",
        );
      }

      qc.setQueryData<PortfolioSnapshot>(queryKey, {
        mode: "local",
        ownerId: LOCAL_OWNER,
        content,
        cloudError: warning,
      });
      return { mode: "local", warning };
    }
  };
}
