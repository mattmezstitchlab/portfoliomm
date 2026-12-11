import {
  DEFAULT_CATERER_PROFILE,
  type CatererProfile,
} from "./caterer-profile";

/** Exemples fictifs : même structure, textes et repères propres à chaque métier. */
export const PROVIDER_PRESETS = {
  traiteur: {
    label: "Traiteur",
    image: "/prestataires/traiteur-table.jpg",
    descriptor: "Cuisine & réception",
    name: "Maison Sélène",
    intro:
      "Une cuisine sensible et généreuse, imaginée autour de vous et de ceux que vous aimez.",
    tagline: "Des moments qui se savourent.",
    approach:
      "De la première idée au dernier verre, nous créons des réceptions vivantes et gourmandes, autour de beaux produits de saison.",
    services:
      "Cocktail & pièces à partager\nDîner de mariage\nBrunch du lendemain",
    menu: "Des produits de saison et un menu imaginé ensemble, au fil de vos envies.",
    projects: "Des tables qui rassemblent, des mariages qui vous ressemblent.",
    detail: "/wedding-media/minisite-champagne.jpg",
    privateLabel: "Menus",
    privateHint: "Ingrédients, fournisseurs et points à vérifier.",
  },
  photographe: {
    label: "Photographe",
    image: "/media-inspiration/photographe.jpg",
    descriptor: "Images & émotions",
    name: "Camille Lumière",
    intro: "Des images vivantes pour garder toute la lumière de votre journée.",
    tagline: "Raconter ce qui vous lie.",
    approach:
      "Un regard attentif aux gestes spontanés, aux lumières changeantes et à toutes les émotions qui font votre histoire.",
    services: "Reportage de mariage\nSéance engagement\nAlbums & tirages",
    menu: "Une présence discrète, des préparatifs à la fête, selon le récit que vous souhaitez garder.",
    projects: "Des histoires vraies, photographiées avec douceur et sincérité.",
    detail: "/wedding-media/vow-couple.jpg",
    privateLabel: "Prises de vue",
    privateHint: "Repérages, matériel et moments à photographier.",
  },
  videaste: {
    label: "Vidéaste",
    image: "/media-inspiration/wedding-video.jpg",
    descriptor: "Films & souvenirs",
    name: "Studio Lueur",
    intro:
      "Des films sensibles, pour retrouver les voix et les mouvements de votre journée.",
    tagline: "Vos histoires en mouvement.",
    approach:
      "Nous filmons les détails, les discours et les instants spontanés pour composer un souvenir qui vous ressemble.",
    services: "Film de mariage\nTeaser\nFilms des discours",
    menu: "Une approche naturelle et un accompagnement pensé avec vous, du tournage à la livraison.",
    projects: "Des images, des voix et des gestes à revoir encore.",
    detail: "/wedding-media/minisite-noir-blanc.jpg",
    privateLabel: "Tournage",
    privateHint: "Repérages, son, matériel et séquences à prévoir.",
  },
  fleuriste: {
    label: "Fleuriste",
    image: "/media-inspiration/wedding-flowers.jpg",
    descriptor: "Fleurs & scénographie",
    name: "Atelier Pollen",
    intro:
      "Des fleurs libres et de saison pour accompagner vos plus beaux moments.",
    tagline: "Faire fleurir votre histoire.",
    approach:
      "Nous imaginons des compositions sensibles, en accord avec votre lieu, votre saison et votre manière de célébrer.",
    services: "Bouquets & boutonnières\nDécor de cérémonie\nTables fleuries",
    menu: "Des fleurs choisies avec soin et une palette créée autour de votre journée.",
    projects: "Des décors vivants, composés pour des moments uniques.",
    detail: "/wedding-media/minisite-garden.jpg",
    privateLabel: "Compositions",
    privateHint: "Fournisseurs, fleurs prévues et installation.",
  },
  dj: {
    label: "DJ",
    image: "/media-inspiration/wedding-music.jpg",
    descriptor: "Musique & fête",
    name: "Studio Tempo",
    intro: "Une bande-son sur mesure pour célébrer, danser et se retrouver.",
    tagline: "Faire vibrer la fête.",
    approach:
      "Du premier morceau à la dernière danse, nous construisons une ambiance fidèle à vos goûts et à vos invités.",
    services: "Cocktail musical\nSoirée dansante\nSon & lumière",
    menu: "Une programmation préparée ensemble, pour accompagner chaque temps fort.",
    projects: "Des pistes de danse pleines de vie et des soirées qui restent.",
    detail: "/wedding-media/minisite-danse.jpg",
    privateLabel: "Musique",
    privateHint: "Morceaux, matériel et contraintes techniques.",
  },
  musicien: {
    label: "Musicien",
    image: "/wedding-media/vow-musique.jpg",
    descriptor: "Musique live",
    name: "Les Heures Bleues",
    intro: "De la musique vivante pour donner une voix à vos moments précieux.",
    tagline: "La beauté du live.",
    approach:
      "Nous imaginons une présence musicale chaleureuse et adaptée à chaque moment de votre célébration.",
    services: "Cérémonie\nCocktail acoustique\nConcert privé",
    menu: "Un répertoire choisi ensemble et adapté à l'ambiance de votre journée.",
    projects: "Des instants partagés, portés par la musique.",
    detail: "/wedding-media/minisite-danse.jpg",
    privateLabel: "Répertoire",
    privateHint: "Morceaux, répétitions, matériel et installation.",
  },
  lieu: {
    label: "Lieu",
    image: "/media-inspiration/tente.jpg",
    descriptor: "Lieux & réception",
    name: "Domaine des Tilleuls",
    intro:
      "Un lieu de caractère pour accueillir votre histoire, entourés de ceux que vous aimez.",
    tagline: "Un lieu à vivre ensemble.",
    approach:
      "Au cœur d'un cadre paisible, nos espaces accueillent les célébrations intimes comme les grandes retrouvailles.",
    services: "Espaces de réception\nCérémonie en extérieur\nHébergement",
    menu: "Des espaces à découvrir et une équipe pour préparer votre venue.",
    projects:
      "Des réceptions singulières dans un lieu qui se transforme avec vous.",
    detail: "/wedding-media/vow-venue.jpg",
    privateLabel: "Logistique",
    privateHint: "Accès, horaires, contraintes du lieu et contacts techniques.",
  },
  officiant: {
    label: "Officiant de cérémonie",
    image: "/media-inspiration/wedding-ceremony.jpg",
    descriptor: "Cérémonie & célébration",
    name: "Les Mots du Jour",
    intro: "Une cérémonie vivante, à votre image.",
    tagline: "Des mots pour votre histoire.",
    approach:
      "Nous imaginons une cérémonie personnelle, avec les mots et les rituels qui vous ressemblent.",
    services: "Cérémonie laïque\nÉcriture\nAccompagnement",
    menu: "Une célébration préparée ensemble.",
    projects: "Des histoires singulières à célébrer.",
    detail: "/media-inspiration/agency-ceremony.jpg",
    privateLabel: "Cérémonie",
    privateHint: "Textes, intervenants et déroulé.",
  },
  petsitter: {
    label: "Wedding pet sitter",
    image: "/media-inspiration/dog-sitter.jpg",
    descriptor: "Animaux & mariage",
    name: "Compagnons de fête",
    intro: "Vos compagnons aussi font partie de la journée.",
    tagline: "À leurs côtés, à vos côtés.",
    approach:
      "Nous accompagnons vos animaux pendant votre mariage, selon leurs besoins et les vôtres.",
    services:
      "Présence pendant la cérémonie\nPromenades\nAccompagnement photos",
    menu: "Une présence attentive adaptée à chaque animal.",
    projects: "Des souvenirs partagés avec vos compagnons.",
    detail: "/media-inspiration/dog-sitter.jpg",
    privateLabel: "Animaux",
    privateHint: "Habitudes, besoins et contacts.",
  },
  technique: {
    label: "Régie technique",
    image: "/media-inspiration/regie.jpg",
    descriptor: "Son, lumière & technique",
    name: "Atelier Régie",
    intro: "Une technique discrète au service de votre journée.",
    tagline: "Dans les coulisses de la fête.",
    approach:
      "Nous préparons et coordonnons les besoins techniques de votre événement.",
    services: "Son & lumière\nInstallation\nRégie",
    menu: "Une organisation technique pensée avec vos prestataires.",
    projects: "Des événements accompagnés jusque dans les détails.",
    detail: "/media-inspiration/wedding-music.jpg",
    privateLabel: "Technique",
    privateHint: "Électricité, matériel et contacts.",
  },
  accessibilite: {
    label: "Accompagnement accessibilité",
    image: "/media-inspiration/accessibilite.jpg",
    descriptor: "Accueil & accessibilité",
    name: "À vos côtés",
    intro: "Un accueil attentif aux besoins de chacun.",
    tagline: "Une fête plus accessible.",
    approach:
      "Nous étudions avec vous les besoins d’accueil et les solutions adaptées à votre événement.",
    services: "Accueil personnalisé\nRepérage\nCoordination",
    menu: "Un accompagnement adapté aux personnes et au lieu.",
    projects: "Des moments partagés avec attention.",
    detail: "/media-inspiration/interprete.jpg",
    privateLabel: "Accueil",
    privateHint: "Besoins d’accès et contacts à coordonner.",
  },
  interprete: {
    label: "Interprète",
    image: "/media-inspiration/interprete.jpg",
    descriptor: "Interprétation & cérémonie",
    name: "Les Mains qui racontent",
    intro: "Faire vivre la cérémonie à chacun.",
    tagline: "Des échanges accessibles.",
    approach:
      "Nous préparons une intervention adaptée au contexte et aux besoins des invités.",
    services: "Interprétation de cérémonie\nPréparation\nCoordination",
    menu: "Une intervention définie ensemble en amont.",
    projects: "Des moments à partager pleinement.",
    detail: "/media-inspiration/wedding-ceremony.jpg",
    privateLabel: "Intervention",
    privateHint: "Langues, besoins et déroulé.",
  },
  location: {
    label: "Location & réception",
    image: "/media-inspiration/tente.jpg",
    descriptor: "Tentes & installations",
    name: "Les Instants nomades",
    intro: "Des espaces pensés pour votre réception.",
    tagline: "Accueillir autrement.",
    approach:
      "Nous imaginons les installations qui accompagnent votre lieu et votre célébration.",
    services: "Tentes de réception\nMobilier\nInstallation",
    menu: "Une installation adaptée à votre lieu.",
    projects: "Des lieux éphémères pour se retrouver.",
    detail: "/media-inspiration/sanitaires.jpg",
    privateLabel: "Installation",
    privateHint: "Accès, matériel et horaires.",
  },
  papeterie: {
    label: "Papeterie & signalétique",
    image: "/media-inspiration/papeterie.jpg",
    descriptor: "Design & détails",
    name: "Atelier Papier",
    intro: "Des détails imprimés pour raconter votre histoire.",
    tagline: "Vos mots, joliment dessinés.",
    approach:
      "Nous créons une papeterie et une signalétique accordées à votre univers.",
    services: "Faire-part\nMenus\nSignalétique",
    menu: "Des créations imaginées autour de votre journée.",
    projects: "Des détails qui font sens.",
    detail: "/media-inspiration/wedding-attire.jpg",
    privateLabel: "Impressions",
    privateHint: "Quantités, formats et délais.",
  },
} as const;
export type ProviderId = keyof typeof PROVIDER_PRESETS;
export function isProviderId(value: string | null): value is ProviderId {
  return value !== null && Object.hasOwn(PROVIDER_PRESETS, value);
}
export function providerProfile(id: ProviderId): CatererProfile {
  const item = PROVIDER_PRESETS[id];
  if (id === "traiteur") return { ...DEFAULT_CATERER_PROFILE };
  return {
    ...DEFAULT_CATERER_PROFILE,
    name: item.name,
    location: `${item.label.toLocaleUpperCase("fr-FR")} · LILLE & AILLEURS`,
    introduction: item.intro,
    tagline: item.tagline,
    approach: item.approach,
    services: item.services,
    menu: item.menu,
    projects: item.projects,
    backgroundImage: item.image,
    featureImage: item.image,
    detailImage: item.detail,
    featureAlt: `${item.label} — visuel d’exemple`,
    detailAlt: "Inspiration de mariage",
    privateServices: "",
    privateMenu: "",
    privateProjects: "",
  };
}
export function providerStorageKey(id: ProviderId) {
  return id === "traiteur"
    ? "aime-caterer-profile:v1"
    : `aime-provider-${id}:v1`;
}
