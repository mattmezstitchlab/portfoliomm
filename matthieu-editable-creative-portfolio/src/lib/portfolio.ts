import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Work = { title: string; category: string; year: string; image: string; description: string; gallery: string[] };
export type Data = {
  role: string; intro: string; introMuted: string; about: string; email: string;
  links: { label: string; url: string }[]; works: Work[];
};

export const u = (id: string) => `https://images.unsplash.com/${id}?w=1400&q=80&auto=format&fit=crop`;
const w = (title: string, category: string, year: string, id: string): Work => ({
  title, category, year, image: u(id),
  description: "Décrivez ici le projet : le contexte, votre rôle, la démarche et le résultat.",
  gallery: [],
});
export const DEFAULT: Data = {
  role: "Directeur artistique",
  intro: "Je suis Matthieu — directeur artistique",
  introMuted: "qui façonne des images et des marques sensibles, précises et humaines.",
  about: "Basé en France, je travaille sur l'identité visuelle, la photographie et la direction créative pour des marques culturelles et indépendantes.",
  email: "contact@matthieu-lecointre.fr",
  links: [{ label: "LinkedIn", url: "https://linkedin.com" }, { label: "Instagram", url: "https://instagram.com" }],
  works: [
    w("Lumen", "Identité", "2026", "photo-1618005182384-a83a8bd57fbe"),
    w("Atelier Nord", "Direction artistique", "2025", "photo-1605721911519-3dfeb3be25e7"),
    w("Mode", "Campagne", "2025", "photo-1541701494587-cb58502866ab"),
    w("Forme", "Packaging", "2024", "photo-1620641788421-7a1c342ea42e"),
    w("Silence", "Photographie", "2024", "photo-1557672172-298e090bd0f1"),
    w("Écho", "Édition", "2023", "photo-1550684376-efcbd6e3f031"),
  ],
};

export const portfolioKey = ["portfolio"];

export function usePortfolio() {
  return useQuery({
    queryKey: portfolioKey,
    queryFn: async () => {
      const { data, error } = await supabase.from("portfolio").select("owner_id, content").eq("id", 1).maybeSingle();
      if (error) throw error;
      const c = (data?.content ?? {}) as Partial<Data>;
      const content: Data = { ...DEFAULT, ...c, works: (c.works ?? DEFAULT.works).map((x) => ({ ...w("", "", "", ""), ...x })) };
      return { ownerId: data?.owner_id ?? null, content };
    },
  });
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

export function useCanEdit() {
  const session = useSession();
  const { data } = usePortfolio();
  return !!session && !!data && (data.ownerId === null || data.ownerId === session.user.id);
}

export function useSave() {
  const qc = useQueryClient();
  return async (content: Data) => {
    const { data: s } = await supabase.auth.getSession();
    const uid = s.session?.user.id;
    if (!uid) throw new Error("Non connecté");
    const { error } = await supabase.from("portfolio").update({ content: content as never, owner_id: uid, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: portfolioKey });
  };
}
