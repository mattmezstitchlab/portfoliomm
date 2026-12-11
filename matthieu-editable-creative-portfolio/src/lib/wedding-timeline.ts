export type WeddingCeremonyStyle = "civile" | "religieuse" | "symbolique";

export type WeddingTimelineSection =
  "préparatifs" | "cérémonie" | "réception" | "soirée";

export type WeddingMoment = {
  id: string;
  title: string;
  description: string;
  section: WeddingTimelineSection;
  durationMinutes: number;
  enabled: boolean;
  optional: boolean;
  anchor?: boolean;
  visibleToGuests?: boolean;
  privateNotes?: string;
};

/** Legacy projects keep their existing visibility: preparations were private. */
export function isWeddingMomentPublic(moment: WeddingMoment): boolean {
  return moment.visibleToGuests ?? moment.section !== "préparatifs";
}

export type WeddingPlan = {
  coupleNames: string;
  date: string;
  venue: string;
  ceremonyStyle: WeddingCeremonyStyle;
  ceremonyTime: string;
  moments: WeddingMoment[];
};

export type WeddingTimelineEntry = {
  moment: WeddingMoment;
  startMinute: number;
  endMinute: number;
};

export const WEDDING_STORAGE_KEY = "mm-wedding-plan:v1";

export const WEDDING_SECTIONS: readonly WeddingTimelineSection[] = [
  "préparatifs",
  "cérémonie",
  "réception",
  "soirée",
];

export const SECTION_LABELS: Record<WeddingTimelineSection, string> = {
  préparatifs: "Les préparatifs",
  cérémonie: "La cérémonie",
  réception: "La réception",
  soirée: "La soirée",
};

export const CEREMONY_STYLE_LABELS: Record<WeddingCeremonyStyle, string> = {
  civile: "Cérémonie civile",
  religieuse: "Cérémonie religieuse",
  symbolique: "Cérémonie laïque ou symbolique",
};

export const DEFAULT_WEDDING_MOMENTS: WeddingMoment[] = [
  {
    id: "preparations",
    title: "Préparatifs & mise en beauté",
    description:
      "Coiffure, maquillage, habillage des proches et derniers détails. Gardez une marge pour profiter du moment.",
    section: "préparatifs",
    durationMinutes: 150,
    enabled: true,
    optional: false,
  },
  {
    id: "getting-dressed",
    title: "Habillage & photos des détails",
    description:
      "Tenues, alliances, bouquet et accessoires ; quelques portraits avant le départ.",
    section: "préparatifs",
    durationMinutes: 35,
    enabled: true,
    optional: false,
  },
  {
    id: "first-look",
    title: "Découverte des mariés — first look",
    description:
      "Un moment à deux avant la cérémonie, si vous souhaitez vous découvrir en privé.",
    section: "préparatifs",
    durationMinutes: 20,
    enabled: false,
    optional: true,
  },
  {
    id: "travel-to-ceremony",
    title: "Trajet & arrivée sur le lieu",
    description:
      "Prévoir le déplacement, le stationnement et quelques minutes de marge avant l’accueil.",
    section: "préparatifs",
    durationMinutes: 30,
    enabled: true,
    optional: false,
  },
  {
    id: "guest-arrival",
    title: "Accueil des invités",
    description:
      "Accueil, orientation, musique d’ambiance et installation des invités.",
    section: "cérémonie",
    durationMinutes: 20,
    enabled: true,
    optional: false,
  },
  {
    id: "ceremony",
    title: "Cérémonie & échange des vœux",
    description:
      "Entrée du cortège, cérémonie, vœux et alliances ; signatures ou rituels selon votre format.",
    section: "cérémonie",
    durationMinutes: 45,
    enabled: true,
    optional: false,
    anchor: true,
  },
  {
    id: "ceremony-exit",
    title: "Sortie des mariés & félicitations",
    description:
      "Sortie, applaudissements, félicitations et premier moment partagé avec vos proches.",
    section: "cérémonie",
    durationMinutes: 20,
    enabled: true,
    optional: false,
  },
  {
    id: "family-photos",
    title: "Photos de groupe & portraits",
    description:
      "Photos avec les familles et les témoins, puis portraits du couple. Une liste de groupes aide à tenir le timing.",
    section: "cérémonie",
    durationMinutes: 40,
    enabled: true,
    optional: false,
  },
  {
    id: "bouquet-toss",
    title: "Lancer du bouquet ou tradition",
    description:
      "À placer pendant le cocktail si vous souhaitez conserver ce rituel ou en prévoir un autre.",
    section: "réception",
    durationMinutes: 10,
    enabled: false,
    optional: true,
  },
  {
    id: "cocktail",
    title: "Cocktail / vin d’honneur",
    description:
      "Un temps de détente, de rencontres et de photos spontanées autour d’un verre.",
    section: "réception",
    durationMinutes: 90,
    enabled: true,
    optional: false,
  },
  {
    id: "room-seating",
    title: "Installation en salle",
    description:
      "Laisser le temps aux invités de rejoindre leurs places avant l’entrée des mariés.",
    section: "réception",
    durationMinutes: 15,
    enabled: true,
    optional: false,
  },
  {
    id: "couple-entrance",
    title: "Entrée des mariés",
    description:
      "Annonce, musique et entrée dans la salle pour ouvrir le dîner.",
    section: "réception",
    durationMinutes: 10,
    enabled: true,
    optional: false,
  },
  {
    id: "dinner",
    title: "Dîner & repas",
    description:
      "Prévoir le service entre les plats et les éventuelles prises de parole.",
    section: "réception",
    durationMinutes: 120,
    enabled: true,
    optional: false,
  },
  {
    id: "speeches",
    title: "Discours & surprises",
    description:
      "Discours des proches, animations ou surprises. À répartir entre les plats si nécessaire.",
    section: "réception",
    durationMinutes: 30,
    enabled: true,
    optional: false,
  },
  {
    id: "cake",
    title: "Dessert & gâteau",
    description:
      "Arrivée du dessert, découpe du gâteau et photos avec vos invités.",
    section: "soirée",
    durationMinutes: 20,
    enabled: true,
    optional: false,
  },
  {
    id: "first-dance",
    title: "Première danse",
    description: "Votre première danse, seule ou entourés de vos proches.",
    section: "soirée",
    durationMinutes: 10,
    enabled: true,
    optional: false,
  },
  {
    id: "party",
    title: "Ouverture du bal & soirée dansante",
    description:
      "Place à la fête. Pensez à transmettre la playlist et les informations utiles au DJ.",
    section: "soirée",
    durationMinutes: 180,
    enabled: true,
    optional: false,
  },
  {
    id: "late-snack",
    title: "Pause gourmande de fin de soirée",
    description:
      "Collation tardive, rafraîchissements ou moment calme avant la reprise de la fête.",
    section: "soirée",
    durationMinutes: 20,
    enabled: false,
    optional: true,
  },
  {
    id: "guest-departure",
    title: "Derniers au revoir & départs",
    description:
      "Fin de réception, navettes et retour des invités en toute sérénité.",
    section: "soirée",
    durationMinutes: 15,
    enabled: true,
    optional: false,
  },
];

export const DEFAULT_WEDDING_PLAN: WeddingPlan = {
  coupleNames: "",
  date: "",
  venue: "",
  ceremonyStyle: "civile",
  ceremonyTime: "15:00",
  moments: DEFAULT_WEDDING_MOMENTS.map((moment) => ({ ...moment })),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const allowedSections = new Set<string>(WEDDING_SECTIONS);
const allowedStyles = new Set<string>(Object.keys(CEREMONY_STYLE_LABELS));

function normalizeDuration(value: unknown, fallback = 30): number {
  const numeric = Number(value);
  return Number.isFinite(numeric)
    ? Math.round(Math.min(480, Math.max(5, numeric)))
    : fallback;
}

function normalizeMoment(value: unknown, index: number): WeddingMoment | null {
  if (!isRecord(value)) return null;
  const id = typeof value["id"] === "string" ? value["id"].trim() : "";
  const title = typeof value["title"] === "string" ? value["title"].trim() : "";
  const section =
    typeof value["section"] === "string" &&
    allowedSections.has(value["section"])
      ? (value["section"] as WeddingTimelineSection)
      : "réception";
  if (!title) return null;
  return {
    id: id || `moment-${index + 1}`,
    title: title.slice(0, 120),
    description:
      typeof value["description"] === "string"
        ? value["description"].slice(0, 500)
        : "",
    section,
    durationMinutes: normalizeDuration(value["durationMinutes"]),
    enabled: value["anchor"] === true || value["enabled"] !== false,
    optional: value["optional"] === true,
    ...(typeof value["visibleToGuests"] === "boolean"
      ? { visibleToGuests: value["visibleToGuests"] }
      : {}),
    ...(typeof value["privateNotes"] === "string"
      ? { privateNotes: value["privateNotes"].slice(0, 4000) }
      : {}),
    ...(value["anchor"] === true ? { anchor: true } : {}),
  };
}

/** Sanitize a saved/exported plan and guarantee one fixed ceremony anchor. */
export function mergeWeddingPlan(raw: unknown): WeddingPlan {
  const value = isRecord(raw) ? raw : {};
  const sourceMoments = Array.isArray(value["moments"])
    ? value["moments"]
    : DEFAULT_WEDDING_MOMENTS;
  const seenIds = new Set<string>();
  const moments = sourceMoments
    .map(normalizeMoment)
    .filter((moment): moment is WeddingMoment => {
      if (!moment || seenIds.has(moment.id)) return false;
      seenIds.add(moment.id);
      return true;
    });

  const anchorIndex = moments.findIndex((moment) => moment.anchor);
  if (anchorIndex >= 0) {
    moments.forEach((moment, index) => {
      if (index !== anchorIndex) delete moment.anchor;
    });
  } else {
    const defaultCeremony = DEFAULT_WEDDING_MOMENTS.find(
      (moment) => moment.anchor,
    )!;
    const existingCeremony = moments.find((moment) => moment.id === "ceremony");
    if (existingCeremony) {
      existingCeremony.anchor = true;
      existingCeremony.enabled = true;
    } else {
      moments.push({ ...defaultCeremony });
    }
  }

  const date = typeof value["date"] === "string" ? value["date"] : "";
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(new Date(`${date}T00:00:00Z`).getTime()) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
  const ceremonyTime =
    typeof value["ceremonyTime"] === "string" &&
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value["ceremonyTime"])
      ? value["ceremonyTime"]
      : DEFAULT_WEDDING_PLAN.ceremonyTime;
  const ceremonyStyle =
    typeof value["ceremonyStyle"] === "string" &&
    allowedStyles.has(value["ceremonyStyle"])
      ? (value["ceremonyStyle"] as WeddingCeremonyStyle)
      : DEFAULT_WEDDING_PLAN.ceremonyStyle;

  return {
    coupleNames:
      typeof value["coupleNames"] === "string"
        ? value["coupleNames"].slice(0, 120)
        : "",
    date: validDate ? date : "",
    venue:
      typeof value["venue"] === "string" ? value["venue"].slice(0, 160) : "",
    ceremonyStyle,
    ceremonyTime,
    moments,
  };
}

export function parseWeddingPlan(json: string): WeddingPlan {
  return mergeWeddingPlan(JSON.parse(json) as unknown);
}

export function createDefaultWeddingPlan(): WeddingPlan {
  return mergeWeddingPlan(DEFAULT_WEDDING_PLAN);
}

export function parseTimeToMinutes(value: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return 15 * 60;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Schedules the selected moments around the fixed ceremony start time.
 * Changing preparation durations moves the start of the day, not the ceremony.
 */
export function calculateWeddingTimeline(
  plan: Pick<WeddingPlan, "moments" | "ceremonyTime">,
): WeddingTimelineEntry[] {
  const active = plan.moments.filter(
    (moment) => moment.enabled || moment.anchor,
  );
  if (active.length === 0) return [];

  const anchorIndex = active.findIndex((moment) => moment.anchor);
  const anchor = anchorIndex >= 0 ? anchorIndex : 0;
  const ceremonyStart = parseTimeToMinutes(plan.ceremonyTime);
  let cursor =
    ceremonyStart -
    active
      .slice(0, anchor)
      .reduce((total, moment) => total + moment.durationMinutes, 0);

  return active.map((moment, index) => {
    if (index === anchor) cursor = ceremonyStart;
    const startMinute = cursor;
    cursor += normalizeDuration(moment.durationMinutes);
    return { moment, startMinute, endMinute: cursor };
  });
}

/** Formats a time and marks any continuation after midnight. */
export function formatWeddingTime(totalMinutes: number): string {
  const dayOffset = Math.floor(totalMinutes / (24 * 60));
  const minuteOfDay = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(minuteOfDay / 60)
    .toString()
    .padStart(2, "0");
  const minute = (minuteOfDay % 60).toString().padStart(2, "0");
  return `${hour}:${minute}${dayOffset > 0 ? ` (+${dayOffset} j)` : ""}`;
}
