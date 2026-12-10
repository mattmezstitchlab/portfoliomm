import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Work = {
  title: string;
  category: string;
  year: string;
  image: string;
  description: string;
  gallery: string[];
};
export type LinkItem = { label: string; url: string };
export type Data = {
  name: string;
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

export const emptyWork = (over: Partial<Work> = {}): Work => ({
  title: "Nouveau projet",
  category: "Catégorie",
  year: String(new Date().getFullYear()),
  image: "",
  description:
    "Décrivez ici le projet : le contexte, votre rôle, la démarche et le résultat.",
  gallery: [],
  ...over,
});

const w = (title: string, category: string, year: string, id: string): Work =>
  emptyWork({ title, category, year, image: u(id) });

export const DEFAULT: Data = {
  name: "Matthieu Laurent\nLecointre",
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

export function mergeContent(raw: unknown): Data {
  const c = (raw && typeof raw === "object" ? raw : {}) as Partial<Data>;
  return {
    ...DEFAULT,
    ...c,
    name: typeof c.name === "string" && c.name.trim() ? c.name : DEFAULT.name,
    links:
      Array.isArray(c.links) && c.links.length
        ? c.links.map((l) => ({
            label: String(l?.label ?? ""),
            url: String(l?.url ?? ""),
          }))
        : DEFAULT.links,
    works: (Array.isArray(c.works) ? c.works : DEFAULT.works).map((x) => ({
      ...emptyWork(),
      ...x,
      gallery: Array.isArray(x?.gallery) ? x.gallery : [],
    })),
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

export const portfolioKey = ["portfolio"] as const;

export type PortfolioSnapshot = {
  mode: StorageMode;
  ownerId: string | null;
  content: Data;
  /** Renseigné quand le cloud est configuré mais injoignable. */
  cloudError: string | null;
};

export function usePortfolio() {
  return useQuery<PortfolioSnapshot>({
    queryKey: [...portfolioKey, storageMode()],
    queryFn: async () => {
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
        return {
          mode,
          ownerId: data?.owner_id ?? null,
          content: mergeContent(data?.content),
          cloudError: null,
        };
      } catch (e) {
        // Le cloud existe mais ne répond pas : le site reste consultable et
        // éditable localement au lieu d'afficher une page d'erreur.
        return {
          mode: "local",
          ownerId: LOCAL_OWNER,
          content: readLocal(),
          cloudError: e instanceof Error ? e.message : "Cloud indisponible",
        };
      }
    },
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
  if (!data) return false;
  if (data.mode === "local") return true;
  return (
    !!session && (data.ownerId === null || data.ownerId === session.user.id)
  );
}

export function useSave() {
  const qc = useQueryClient();
  return async (content: Data) => {
    const snap = qc.getQueryData<PortfolioSnapshot>([
      ...portfolioKey,
      storageMode(),
    ]);
    const mode = snap?.mode ?? storageMode();
    if (mode === "local") {
      writeLocal(content);
    } else {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id;
      if (!uid) throw new Error("Non connecté");
      const { error } = await supabase
        .from("portfolio")
        .update({
          content: content as never,
          owner_id: uid,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);
      if (error) throw error;
    }
    await qc.invalidateQueries({ queryKey: portfolioKey });
  };
}
