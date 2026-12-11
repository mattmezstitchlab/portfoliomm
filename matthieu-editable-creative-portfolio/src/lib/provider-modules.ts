import { SPECIALTY_KEYS } from "./provider-specialties";
import type { ProviderId } from "./provider-presets";

export type ModuleKind =
  "galerie" | "films" | "playlist" | "catalogue" | "informations";
export type ModuleItem = {
  title: string;
  description: string;
  media: string;
  alt?: string;
  details?: Record<string, string>;
  transcript?: string;
  captions?: string;
};
export type ModuleConfig = {
  kind: ModuleKind;
  title: string;
  description: string;
  items: ModuleItem[];
  privateLabel: string;
  privateHint: string;
};
const moduleConfig = (
  kind: ModuleKind,
  title: string,
  description: string,
  privateLabel: string,
  privateHint: string,
  examples: [string, string, string][],
): ModuleConfig => ({
  kind,
  title,
  description,
  privateLabel,
  privateHint,
  items: examples.map(([title, description, media]) => ({
    title,
    description,
    media,
  })),
});
export const PROVIDER_MODULES: Record<ProviderId, ModuleConfig> = {
  photographe: moduleConfig(
    "galerie",
    "Reportages photographiques",
    "Des histoires racontées en images.",
    "Prises de vue",
    "Repérages, matériel et moments à photographier.",
    [
      [
        "Cérémonie au jardin",
        "Un instant partagé.",
        "/media-inspiration/wedding-ceremony.jpg",
      ],
      ["La fête", "Une réception en lumière.", "/media-inspiration/tente.jpg"],
      [
        "Détails fleuris",
        "Une composition de saison.",
        "/media-inspiration/wedding-flowers.jpg",
      ],
    ],
  ),
  videaste: moduleConfig(
    "films",
    "Films de mariage",
    "Des films pour retrouver les voix et les mouvements de la journée.",
    "Tournage",
    "Séquences, son, matériel et livrables.",
    [
      ["Film de mariage", "Ajoutez le lien public de votre film.", ""],
      ["Teaser", "Un aperçu de votre travail.", ""],
    ],
  ),
  musicien: moduleConfig(
    "playlist",
    "À écouter",
    "Découvrez un aperçu du répertoire et des morceaux proposés.",
    "Répertoire",
    "Morceaux demandés, répétitions et fiche technique.",
    [
      ["Cérémonie acoustique", "Ajoutez un lien vers votre extrait audio.", ""],
      ["Cocktail en musique", "Un exemple de formation.", ""],
    ],
  ),
  dj: moduleConfig(
    "playlist",
    "La bande-son",
    "Des ambiances musicales pour accompagner la fête.",
    "Musique",
    "Morceaux souhaités ou interdits, timing et matériel.",
    [
      ["Cocktail", "Ajoutez un lien vers une playlist ou un extrait.", ""],
      ["Piste de danse", "Une ambiance pour la soirée.", ""],
    ],
  ),
  traiteur: moduleConfig(
    "catalogue",
    "À la carte",
    "Quelques inspirations à adapter à chaque réception.",
    "Cuisine & service",
    "Allergènes, quantités, fournisseurs et service.",
    [
      [
        "Cocktail de saison",
        "Pièces à partager et produits du moment.",
        "/media-inspiration/agency-hero.jpg",
      ],
      [
        "Dîner de réception",
        "Un menu imaginé ensemble.",
        "/prestataires/traiteur-table.jpg",
      ],
    ],
  ),
  fleuriste: moduleConfig(
    "galerie",
    "Compositions florales",
    "Bouquets, tables et décors de cérémonie.",
    "Compositions",
    "Variétés, saison, fournisseurs et installation.",
    [
      [
        "Composition de saison",
        "Une palette naturelle.",
        "/media-inspiration/wedding-flowers.jpg",
      ],
      [
        "Décor de cérémonie",
        "Un cadre fleuri.",
        "/media-inspiration/agency-ceremony.jpg",
      ],
    ],
  ),
  lieu: moduleConfig(
    "catalogue",
    "Les espaces",
    "Découvrez les espaces et leurs possibilités.",
    "Logistique",
    "Accès techniques, horaires et contraintes du lieu.",
    [
      [
        "Réception sous tente",
        "Capacité à définir selon votre événement.",
        "/media-inspiration/tente.jpg",
      ],
      [
        "Cérémonie",
        "Un espace à découvrir ensemble.",
        "/media-inspiration/agency-ceremony.jpg",
      ],
    ],
  ),
  officiant: moduleConfig(
    "informations",
    "Votre cérémonie",
    "Des moments et des rituels qui vous ressemblent.",
    "Cérémonie",
    "Trame, textes et interventions.",
    [
      ["Cérémonie laïque", "Une célébration écrite avec vous.", ""],
      ["Rituels & lectures", "Des propositions adaptées à votre histoire.", ""],
    ],
  ),
  petsitter: moduleConfig(
    "informations",
    "À leurs côtés",
    "Un accompagnement adapté à vos compagnons.",
    "Animaux",
    "Habitudes, besoins et contacts utiles ; évitez les données sensibles.",
    [
      ["Pendant la cérémonie", "Une présence attentive pour votre animal.", ""],
      ["Promenade & photos", "Une organisation adaptée à ses besoins.", ""],
    ],
  ),
  technique: moduleConfig(
    "catalogue",
    "Son & lumière",
    "Des solutions techniques pour votre événement.",
    "Technique",
    "Plan technique, alimentation, installation et démontage.",
    [
      [
        "Sonorisation",
        "Des solutions adaptées au lieu.",
        "/media-inspiration/regie.jpg",
      ],
      [
        "Lumière",
        "Une ambiance pour chaque moment.",
        "/media-inspiration/wedding-music.jpg",
      ],
    ],
  ),
  accessibilite: moduleConfig(
    "informations",
    "Un accueil attentif",
    "Des solutions à étudier ensemble selon les besoins et le lieu.",
    "Accueil",
    "Coordination pratique : ne stockez pas de données médicales ou sensibles.",
    [
      [
        "Repérage du lieu",
        "Identifier les points d’attention avant la journée.",
        "",
      ],
      [
        "Accompagnement",
        "Définir les modalités avec les personnes concernées.",
        "",
      ],
    ],
  ),
  interprete: moduleConfig(
    "informations",
    "Interprétation",
    "Des interventions adaptées à votre événement.",
    "Intervention",
    "Préparation, termes et déroulé, sans données sensibles.",
    [
      ["Cérémonie", "Langues et modalités à définir ensemble.", ""],
      ["Préparation", "Un échange en amont pour adapter l’intervention.", ""],
    ],
  ),
  location: moduleConfig(
    "catalogue",
    "Les installations",
    "Des espaces et équipements pour votre réception.",
    "Installation",
    "Stock, transport, dimensions et montage.",
    [
      [
        "Tente de réception",
        "Un espace à adapter à votre lieu.",
        "/media-inspiration/tente.jpg",
      ],
      [
        "Installations complémentaires",
        "Des solutions pratiques à étudier ensemble.",
        "/media-inspiration/sanitaires.jpg",
      ],
    ],
  ),
  papeterie: moduleConfig(
    "galerie",
    "Papier & détails",
    "Des créations et supports pour accompagner votre journée.",
    "Impressions",
    "Formats, quantités, corrections et délais.",
    [
      [
        "Signalétique",
        "Une identité pour accueillir vos invités.",
        "/media-inspiration/papeterie.jpg",
      ],
      [
        "Cérémonie",
        "Des détails pour chaque moment.",
        "/media-inspiration/agency-ceremony.jpg",
      ],
    ],
  ),
};
export const MODULE_DEMOS: Record<ModuleKind, ModuleConfig> = {
  galerie: PROVIDER_MODULES.photographe,
  films: PROVIDER_MODULES.videaste,
  playlist: PROVIDER_MODULES.musicien,
  catalogue: PROVIDER_MODULES.location,
  informations: PROVIDER_MODULES.officiant,
};
export const MODULE_LABELS: Record<ModuleKind, string> = {
  galerie: "Galerie d’images",
  films: "Films & vidéos",
  playlist: "Playlist & audio",
  catalogue: "Catalogue",
  informations: "Fiches pratiques",
};
export function isModuleKind(value: string): value is ModuleKind {
  return Object.hasOwn(MODULE_DEMOS, value);
}
export function parseModuleItems(
  raw: string,
  defaults: ModuleItem[],
): ModuleItem[] {
  if (!raw) return defaults;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return defaults;
    return value
      .slice(0, 24)
      .filter(
        (item): item is Record<string, unknown> =>
          !!item && typeof item === "object" && !Array.isArray(item),
      )
      .map((item) => ({
        title:
          typeof item["title"] === "string" ? item["title"].slice(0, 160) : "",
        description:
          typeof item["description"] === "string"
            ? item["description"].slice(0, 1000)
            : "",
        alt: typeof item["alt"] === "string" ? item["alt"].slice(0, 200) : "",
        transcript:
          typeof item["transcript"] === "string"
            ? item["transcript"].slice(0, 4000)
            : "",
        captions:
          typeof item["captions"] === "string"
            ? item["captions"].slice(0, 2048)
            : "",
        details:
          item["details"] &&
          typeof item["details"] === "object" &&
          !Array.isArray(item["details"])
            ? Object.fromEntries(
                Object.entries(item["details"])
                  .filter(
                    ([key, value]) =>
                      SPECIALTY_KEYS.has(key) && typeof value === "string",
                  )
                  .map(([key, value]) => [
                    key,
                    (value as string).slice(0, 500),
                  ]),
              )
            : {},
        media:
          typeof item["media"] === "string"
            ? item["media"].slice(0, 2_000_000)
            : "",
      }));
  } catch {
    return defaults;
  }
}
export function safeModuleUrl(value: string): string {
  const s = value.trim();
  if (
    s.length <= 2_000_000 &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s)
  )
    return s;
  if (s.startsWith("/") && !s.startsWith("//") && !/[\s\\"'<>]/.test(s))
    return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" && !u.username && !u.password ? u.href : "";
  } catch {
    return "";
  }
}
