import type { ProviderId } from "./provider-presets";
export type SpecialtyField = { key: string; label: string; example: string };
const field = (
  key: string,
  label: string,
  example: string,
): SpecialtyField => ({ key, label, example });
/** Public optional fields: no private client or medical information. */
export const PROVIDER_SPECIALTIES: Record<ProviderId, SpecialtyField[]> = {
  photographe: [
    field("photo_style", "Style de reportage", "Documentaire, éditorial…"),
    field("photo_delivery", "Livrables proposés", "Galerie, album, tirages…"),
  ],
  videaste: [
    field("video_format", "Format du film", "Film long, teaser…"),
    field("video_duration", "Durée indicative", "Par exemple : 5 minutes"),
  ],
  musicien: [
    field("music_formation", "Formation", "Solo, duo, ensemble…"),
    field(
      "music_repertoire",
      "Répertoire ou style",
      "Jazz, classique, acoustique…",
    ),
  ],
  dj: [
    field("dj_ambiance", "Ambiance musicale", "Disco, généraliste, électro…"),
    field(
      "dj_equipment",
      "Son et lumière proposés",
      "À définir selon la prestation",
    ),
  ],
  traiteur: [
    field("food_format", "Format de service", "Cocktail, dîner servi, buffet…"),
    field(
      "food_options",
      "Options culinaires",
      "Végétarien, produits de saison…",
    ),
  ],
  fleuriste: [
    field(
      "flowers_season",
      "Saison ou palette",
      "Fleurs de saison, tons naturels…",
    ),
    field(
      "flowers_type",
      "Type de composition",
      "Bouquet, arche, centre de table…",
    ),
  ],
  lieu: [
    field(
      "venue_capacity",
      "Capacité indicative",
      "Par exemple : jusqu’à 80 personnes",
    ),
    field(
      "venue_facilities",
      "Équipements et accessibilité",
      "Espaces, accès, hébergement…",
    ),
  ],
  officiant: [
    field("ceremony_format", "Format de cérémonie", "Laïque, symbolique…"),
    field("ceremony_languages", "Langues proposées", "À renseigner"),
  ],
  petsitter: [
    field("pet_animals", "Animaux accompagnés", "Chiens, chats…"),
    field(
      "pet_scope",
      "Prise en charge proposée",
      "Cérémonie, promenade, photos…",
    ),
  ],
  technique: [
    field("tech_service", "Prestation technique", "Sonorisation, éclairage…"),
    field(
      "tech_scope",
      "Périmètre d’intervention",
      "Installation, régie, démontage…",
    ),
  ],
  accessibilite: [
    field(
      "access_service",
      "Type d’accompagnement",
      "Repérage, accueil, coordination…",
    ),
    field(
      "access_scope",
      "Modalités proposées",
      "À définir avec les personnes concernées",
    ),
  ],
  interprete: [
    field(
      "interpret_languages",
      "Langues et modalités",
      "Langues parlées ou signées",
    ),
    field("interpret_setting", "Cadre d’intervention", "Cérémonie, discours…"),
  ],
  location: [
    field(
      "rental_dimensions",
      "Dimensions ou capacité",
      "À préciser selon l’installation",
    ),
    field("rental_delivery", "Livraison et montage", "Zone et modalités"),
  ],
  papeterie: [
    field(
      "paper_format",
      "Supports et formats",
      "Faire-part, menus, signalétique…",
    ),
    field(
      "paper_finish",
      "Papiers et finitions",
      "Papier texturé, impression…",
    ),
  ],
};
export const SPECIALTY_KEYS = new Set(
  Object.values(PROVIDER_SPECIALTIES)
    .flat()
    .map((item) => item.key),
);
