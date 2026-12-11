/** Local prototype: public fields and private working notes are deliberately separate. */
export interface CatererProfile {
  name: string;
  tagline: string;
  location: string;
  introduction: string;
  approach: string;
  services: string;
  menu: string;
  projects: string;
  contact: string;
  backgroundImage: string;
  featureImage: string;
  detailImage: string;
  featureAlt: string;
  detailAlt: string;
  privateServices: string;
  privateMenu: string;
  privateProjects: string;
  moduleItems: string;
  modulePrivate: string;
  moduleTitle: string;
  moduleDescription: string;
}
export const CATERER_STORAGE_KEY = "aime-caterer-profile:v1";
export const DEFAULT_CATERER_PROFILE: CatererProfile = {
  name: "Maison Sélène",
  tagline: "Des moments qui se savourent.",
  location: "TRAITEUR DE MARIAGE · LILLE & AILLEURS",
  introduction:
    "Une cuisine sensible et généreuse, imaginée autour de vous et de ceux que vous aimez.",
  approach:
    "De la première idée au dernier verre, nous créons des réceptions vivantes, sincères et gourmandes. Une table de saison, de beaux produits et le plaisir de recevoir.",
  services:
    "Cocktail & pièces à partager\nDîner de mariage\nBrunch du lendemain",
  menu: "Des produits de saison, des assiettes colorées et un menu imaginé ensemble, au fil de vos envies.",
  projects: "Des tables qui rassemblent, des mariages qui vous ressemblent.",
  contact: "bonjour@example.fr",
  backgroundImage: "/prestataires/traiteur-table.jpg",
  featureImage: "/prestataires/traiteur-table.jpg",
  detailImage: "/wedding-media/minisite-champagne.jpg",
  featureAlt: "Table de réception dressée",
  detailAlt: "Inspiration de réception",
  privateServices: "",
  privateMenu: "",
  privateProjects: "",
  moduleItems: "",
  modulePrivate: "",
  moduleTitle: "",
  moduleDescription: "",
};
export function safeProfileImage(value: string): string {
  const input = value.trim();
  if (
    input.length <= 2_000_000 &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(input)
  )
    return input;
  if (
    input.startsWith("/") &&
    !input.startsWith("//") &&
    !/[\s\\"'<>]/.test(input)
  )
    return input;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
export function normalizeCatererProfile(input: unknown): CatererProfile {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Fichier invalide");
  const raw = input as Record<string, unknown>;
  const result = { ...DEFAULT_CATERER_PROFILE };
  for (const key of Object.keys(result) as (keyof CatererProfile)[]) {
    if (typeof raw[key] === "string")
      result[key] = (raw[key] as string).slice(
        0,
        key.endsWith("Image")
          ? 2_000_000
          : key === "moduleItems"
            ? 4_500_000
            : 4000,
      );
  }
  return result;
}
export function publicImageUrl(value: string, origin: string): string {
  const safe = safeProfileImage(value);
  return safe.startsWith("/") ? `${origin}${safe}` : safe;
}
