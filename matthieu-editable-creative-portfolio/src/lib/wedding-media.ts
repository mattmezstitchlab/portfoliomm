import { inspirationImages } from "./inspiration-media";

export type WeddingMediaKind = "image" | "video";

export type WeddingMediaAsset = {
  id: string;
  kind: WeddingMediaKind;
  title: string;
  alt: string;
  category: string;
  url: string;
  poster?: string;
  sourceRepo: string;
  sourcePath: string;
  sourceUrl: string;
};

const REPOSITORIES = {
  MINISITEWEDDING: {
    name: "mattmezstitchlab/MINISITEWEDDING",
    commit: "c0d79a86f3818076d57d0def8e1d24674544bc2e",
  },
  WEDDINGCITY: {
    name: "mattmezstitchlab/WEDDINGCITY",
    commit: "4c94aed17e43f9ca0d5e14540349c04e905f98d9",
  },
  vow: {
    name: "mattmezstitchlab/vow",
    commit: "05a52030694cfed776e896cd48b71bb38f260f14",
  },
  "byaime-one-page": {
    name: "mattmezstitchlab/byaime-one-page",
    commit: "cc0890dfed05f9c149938ee4ed59d88918c61705",
  },
} as const;

type WeddingRepositoryKey = keyof typeof REPOSITORIES;

type MediaInput = {
  id: string;
  kind: WeddingMediaKind;
  title: string;
  category: string;
  repository: WeddingRepositoryKey;
  path: string;
  alt?: string;
  poster?: string;
  localExtension?: string;
};

function createAsset(input: MediaInput): WeddingMediaAsset {
  const repository = REPOSITORIES[input.repository];
  const extension =
    input.localExtension ??
    input.path.split(".").at(-1)?.toLowerCase() ??
    "jpg";
  const encodedPath = input.path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return {
    id: input.id,
    kind: input.kind,
    title: input.title,
    alt: input.alt ?? input.title,
    category: input.category,
    url: `/wedding-media/${input.id}.${extension}`,
    ...(input.poster ? { poster: input.poster } : {}),
    sourceRepo: repository.name,
    sourcePath: input.path,
    sourceUrl: `https://github.com/${repository.name}/blob/${repository.commit}/${encodedPath}`,
  };
}

const image = (
  id: string,
  title: string,
  category: string,
  repository: WeddingRepositoryKey,
  path: string,
  alt?: string,
  localExtension?: string,
) =>
  createAsset({
    id,
    kind: "image",
    title,
    category,
    repository,
    path,
    ...(alt !== undefined ? { alt } : {}),
    ...(localExtension ? { localExtension } : {}),
  });

const video = (id: string, title: string, path: string, poster: string) =>
  createAsset({
    id,
    kind: "video",
    title,
    category: "Film de mariage",
    repository: "byaime-one-page",
    path,
    poster,
  });

const ceremonyPoster = "/wedding-media/weddingcity-ceremonie.jpg";
const portraitPoster = "/wedding-media/weddingcity-temoin.jpg";
const attirePoster = "/wedding-media/minisite-couple-paris.jpg";

/** Sélection de médias issus de dépôts publics, copiés localement et épinglés à leur commit source. */
export const WEDDING_MEDIA_LIBRARY: WeddingMediaAsset[] = [
  ...inspirationImages.map((item): WeddingMediaAsset => ({
    ...item,
    kind: "image",
    sourceRepo: "Visuels fournis · inspiration",
    sourcePath: item.url,
    sourceUrl: item.url,
  })),
  image(
    "minisite-hero-wedding",
    "Le grand jour",
    "Couples & célébration",
    "MINISITEWEDDING",
    "public/images/hero-wedding.jpg",
    "Scène de mariage pour la couverture de l’invitation",
  ),
  image(
    "minisite-couple-paris",
    "Couple à Paris",
    "Couples & célébration",
    "MINISITEWEDDING",
    "public/images/couple-paris.jpg",
  ),
  image(
    "minisite-chateau",
    "Réception au château",
    "Lieux",
    "MINISITEWEDDING",
    "public/images/chateau.jpg",
  ),
  image(
    "minisite-chateau-tilleuls",
    "Le château des Tilleuls",
    "Lieux",
    "MINISITEWEDDING",
    "public/images/chateau-tilleuls.jpg",
  ),
  image(
    "minisite-bouquet",
    "Le bouquet",
    "Détails",
    "MINISITEWEDDING",
    "public/images/bouquet.jpg",
  ),
  image(
    "minisite-champagne",
    "Champagne & retrouvailles",
    "Réception",
    "MINISITEWEDDING",
    "public/images/champagne.jpg",
  ),
  image(
    "minisite-terrasse",
    "La terrasse",
    "Lieux",
    "MINISITEWEDDING",
    "public/images/terrasse.jpg",
  ),
  image(
    "minisite-table-noir",
    "La table du dîner",
    "Réception",
    "MINISITEWEDDING",
    "public/images/table-noir.jpg",
  ),
  image(
    "minisite-danse",
    "Première danse",
    "Fête",
    "MINISITEWEDDING",
    "public/images/danse.jpg",
  ),
  image(
    "minisite-garden",
    "Le jardin",
    "Lieux",
    "MINISITEWEDDING",
    "public/images/garden.jpg",
  ),
  image(
    "minisite-club-amour",
    "Club Amour",
    "Fête",
    "MINISITEWEDDING",
    "public/images/club-amour.jpg",
  ),
  image(
    "minisite-desert-motel",
    "Desert Motel",
    "Univers",
    "MINISITEWEDDING",
    "public/images/desert-motel.jpg",
  ),
  image(
    "minisite-foret-noire",
    "Forêt Noire",
    "Univers",
    "MINISITEWEDDING",
    "public/images/foret-noire.jpg",
  ),
  image(
    "minisite-brutal",
    "Béton Brut",
    "Univers",
    "MINISITEWEDDING",
    "public/images/brutal.jpg",
  ),
  image(
    "minisite-cinema",
    "Cinéma",
    "Univers",
    "MINISITEWEDDING",
    "public/images/cinema.jpg",
  ),
  image(
    "minisite-phare-vows",
    "Vœux au phare",
    "Cérémonie",
    "MINISITEWEDDING",
    "public/images/phare-vows.jpg",
  ),
  image(
    "minisite-train-vows",
    "Vœux en voyage",
    "Cérémonie",
    "MINISITEWEDDING",
    "public/images/train-vows.jpg",
  ),
  image(
    "minisite-supermarche-vows",
    "Vœux au supermarché",
    "Cérémonie",
    "MINISITEWEDDING",
    "public/images/supermarche-vows.jpg",
  ),
  image(
    "minisite-zero-contrainte",
    "Mariage sans contrainte",
    "Univers",
    "MINISITEWEDDING",
    "public/images/zero-contrainte-wedding.jpg",
  ),
  image(
    "minisite-desert-pool",
    "Une parenthèse au désert",
    "Univers",
    "MINISITEWEDDING",
    "public/images/desert-pool-vows.jpg",
  ),
  image(
    "minisite-club-strobe",
    "La piste après minuit",
    "Fête",
    "MINISITEWEDDING",
    "public/images/club-strobe-kiss.jpg",
  ),
  image(
    "minisite-noir-blanc",
    "Noir & blanc",
    "Détails",
    "MINISITEWEDDING",
    "public/images/noir-blanc.jpg",
  ),
  image(
    "vow-couple",
    "Un couple, un grand jour",
    "Couples & célébration",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/couple-1.jpg",
  ),
  image(
    "vow-wedding-1",
    "La cérémonie",
    "Cérémonie",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/wedding-1.jpg",
  ),
  image(
    "vow-wedding-2",
    "Le jour J",
    "Couples & célébration",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/wedding-2.jpg",
  ),
  image(
    "vow-venue",
    "Le lieu de réception",
    "Lieux",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/venue-1.jpg",
  ),
  image(
    "vow-booth",
    "Le photobooth",
    "Fête",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/booth-1.jpg",
    undefined,
    "png",
  ),
  image(
    "vow-musique",
    "Musique en direct",
    "Fête",
    "vow",
    "agon-agent_1-f2c1c3b7/public/img/hero-sax.jpg",
  ),
  image(
    "weddingcity-grandjour",
    "Grand jour",
    "Éditorial",
    "WEDDINGCITY",
    "public/editorial/grandjour-hero.jpg",
  ),
  image(
    "weddingcity-ceremonie",
    "Cérémonie en plein air",
    "Cérémonie",
    "WEDDINGCITY",
    "public/editorial/moments/ceremonie.jpg",
  ),
  image(
    "weddingcity-cocktail",
    "L’heure du cocktail",
    "Réception",
    "WEDDINGCITY",
    "public/editorial/moments/cocktail.jpg",
  ),
  image(
    "weddingcity-diner",
    "À table",
    "Réception",
    "WEDDINGCITY",
    "public/editorial/moments/diner.jpg",
  ),
  image(
    "weddingcity-soiree",
    "La fête commence",
    "Fête",
    "WEDDINGCITY",
    "public/editorial/moments/soiree.jpg",
  ),
  image(
    "weddingcity-temoin",
    "Un regard complice",
    "Portraits",
    "WEDDINGCITY",
    "public/editorial/people/temoin.jpg",
  ),
  video(
    "byaime-video-vows",
    "L’échange des vœux",
    "artifacts/byaime-onepage/public/videos/wedding-ceremony-vows.mp4",
    ceremonyPoster,
  ),
  video(
    "byaime-video-portrait",
    "Portrait de mariage",
    "artifacts/byaime-onepage/public/videos/wedding-portrait-photographer.mp4",
    portraitPoster,
  ),
  video(
    "byaime-video-attire",
    "Tenue du grand jour",
    "artifacts/byaime-onepage/public/videos/wedding-attire-muse.mp4",
    attirePoster,
  ),
];

export const DEFAULT_WEDDING_COVER_ID = "minisite-hero-wedding";
export const DEFAULT_WEDDING_GALLERY_IDS = [
  "minisite-couple-paris",
  "weddingcity-cocktail",
  "weddingcity-diner",
  "byaime-video-vows",
] as const;

export function findWeddingMediaById(
  id: string,
  customMedia: readonly WeddingMediaAsset[] = [],
): WeddingMediaAsset | undefined {
  return (
    WEDDING_MEDIA_LIBRARY.find((asset) => asset.id === id) ??
    customMedia.find((asset) => asset.id === id)
  );
}
