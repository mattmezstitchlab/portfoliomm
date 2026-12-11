import { siteUrl } from "@/lib/seo";
import {
  calculateWeddingTimeline,
  formatWeddingTime,
  isWeddingMomentPublic,
  mergeWeddingPlan,
  type WeddingPlan,
} from "@/lib/wedding-timeline";
import {
  DEFAULT_WEDDING_COVER_ID,
  DEFAULT_WEDDING_GALLERY_IDS,
  findWeddingMediaById,
  WEDDING_MEDIA_LIBRARY,
  type WeddingMediaAsset,
} from "@/lib/wedding-media";

export const WEDDING_MICROSITE_STORAGE_KEY = "mm-wedding-microsite:v1";
export const MAX_WEDDING_GALLERY_ITEMS = 8;
export const MAX_CUSTOM_WEDDING_MEDIA = 40;

export const WEDDING_MICROSITE_THEMES = {
  papier: {
    label: "Papier ivoire",
    background: "#f7f4ee",
    foreground: "#24211d",
    surface: "#fffdf8",
    muted: "#716b63",
    accent: "#5f4a3a",
  },
  sauge: {
    label: "Sauge",
    background: "#f1f4ef",
    foreground: "#25352c",
    surface: "#fbfdf9",
    muted: "#647166",
    accent: "#365546",
  },
  neutre: {
    label: "Blanc éditorial",
    background: "#ffffff",
    foreground: "#1a1a1a",
    surface: "#ffffff",
    muted: "#666666",
    accent: "#222222",
  },
  ocean: {
    label: "Bleu contemporain",
    background: "#f1f4fb",
    foreground: "#1d305f",
    surface: "#ffffff",
    muted: "#596883",
    accent: "#2e50bc",
  },
  nuit: {
    label: "Nuit",
    background: "#171a21",
    foreground: "#f5f1e9",
    surface: "#222630",
    muted: "#b8b4ad",
    accent: "#c9aa7b",
  },
} as const;

export type WeddingMicrositeTheme = keyof typeof WEDDING_MICROSITE_THEMES;

export const ENVELOPE_STYLES = {
  classique: "Classique",
  portefeuille: "Portefeuille",
  diamant: "Diamant",
} as const;
export const SEAL_STYLES = {
  initiales: "Initiales",
  botanique: "Botanique",
  coeur: "Cœur",
  sans: "Sans cachet",
} as const;
export const INVITATION_FONTS = {
  classique: "Sérif classique",
  moderne: "Moderne",
  manuscrite: "Manuscrite",
} as const;
export const INVITATION_PAPERS = {
  ivoire: "Ivoire",
  blanc: "Blanc",
  kraft: "Kraft",
} as const;
export const INVITATION_DESIGNS = {
  cadre: "Cadre fin",
  minimal: "Minimaliste",
  editorial: "Éditorial",
} as const;
export type WeddingInvitationAppearance = {
  envelopeStyle: keyof typeof ENVELOPE_STYLES;
  sealStyle: keyof typeof SEAL_STYLES;
  fontStyle: keyof typeof INVITATION_FONTS;
  paperStyle: keyof typeof INVITATION_PAPERS;
  designStyle: keyof typeof INVITATION_DESIGNS;
};
export const DEFAULT_INVITATION_APPEARANCE: WeddingInvitationAppearance = {
  envelopeStyle: "classique",
  sealStyle: "initiales",
  fontStyle: "classique",
  paperStyle: "ivoire",
  designStyle: "cadre",
};

export type WeddingCollectionStyle =
  "classique" | "mediterranee" | "jardin" | "contemporain" | "minimaliste";

export type WeddingMicrositeDraft = {
  collectionStyle: WeddingCollectionStyle;
  introduction: string;
  practicalInfo: string;
  menu: string;
  privateVenueNotes: string;
  privateMenuNotes: string;
  invitationText: string;
  envelopeColor: string;
  invitationAppearance: WeddingInvitationAppearance;
  story: string;
  rsvpEmail: string;
  rsvpDeadline: string;
  theme: WeddingMicrositeTheme;
  heroMediaId: string;
  galleryMediaIds: string[];
  customMedia: WeddingMediaAsset[];
};

export type WeddingMicrositeProject = {
  kind: "mm-wedding-microsite";
  version: 1;
  plan: WeddingPlan;
  draft: WeddingMicrositeDraft;
};

export type WeddingRsvpReply = {
  name: string;
  attendance: "oui" | "non";
  guests: number;
  note: string;
};

export function createDefaultWeddingMicrositeDraft(): WeddingMicrositeDraft {
  return {
    collectionStyle: "classique",
    introduction: "Une journée à partager, des souvenirs à inventer.",
    practicalInfo: "Informations d’accès et de stationnement à préciser.",
    menu: "Un repas festif à partager ensemble.",
    privateVenueNotes: "",
    privateMenuNotes: "",
    envelopeColor: "#d5cbbb",
    invitationAppearance: { ...DEFAULT_INVITATION_APPEARANCE },
    invitationText:
      "Nous avons la joie de vous inviter à célébrer notre mariage.",
    story:
      "Nous avons hâte de vous retrouver. Retrouvez ici les informations essentielles et dites-nous si vous serez des nôtres.",
    rsvpEmail: "",
    rsvpDeadline: "",
    theme: "papier",
    heroMediaId: DEFAULT_WEDDING_COVER_ID,
    galleryMediaIds: [...DEFAULT_WEDDING_GALLERY_IDS],
    customMedia: [],
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

function stringValue(value: unknown, fallback: string, maxLength: number) {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : fallback;
}

function validIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** Accept HTTPS direct-media URLs only; reject credentials and unsafe protocols. */
export function normalizeWeddingMediaUrl(value: string): string | null {
  const input = value.trim();
  if (!input || input.length > 2048) return null;
  try {
    const url = new URL(input);
    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      url.hostname.includes("%") ||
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

export function weddingVideoMimeType(value: string): string {
  const path = value.split(/[?#]/, 1)[0]?.toLowerCase() ?? "";
  if (path.endsWith(".webm")) return "video/webm";
  if (path.endsWith(".mov")) return "video/quicktime";
  return "video/mp4";
}

export function isValidWeddingEmail(value: string): boolean {
  const email = value.trim();
  return (
    email.length <= 254 &&
    /^[a-z\d._%+-]+@(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,63}$/i.test(
      email,
    ) &&
    !email.includes("..")
  );
}

function normalizeCustomMedia(value: unknown): WeddingMediaAsset | null {
  if (!isRecord(value)) return null;
  const id = stringValue(value["id"], "", 80);
  const kind = value["kind"];
  const title = stringValue(value["title"], "", 100);
  const url =
    typeof value["url"] === "string"
      ? normalizeWeddingMediaUrl(value["url"])
      : null;
  if (
    !/^user-[a-z\d-]{1,74}$/i.test(id) ||
    WEDDING_MEDIA_LIBRARY.some((asset) => asset.id === id) ||
    (kind !== "image" && kind !== "video") ||
    !title ||
    !url
  ) {
    return null;
  }

  const poster =
    kind === "video" && typeof value["poster"] === "string"
      ? (normalizeWeddingMediaUrl(value["poster"]) ?? undefined)
      : undefined;
  const sourceUrl =
    typeof value["sourceUrl"] === "string"
      ? (normalizeWeddingMediaUrl(value["sourceUrl"]) ?? url)
      : url;

  return {
    id,
    kind,
    title,
    alt: stringValue(value["alt"], title, 180),
    category: stringValue(value["category"], "Ajout personnel", 60),
    url,
    ...(poster ? { poster } : {}),
    sourceRepo: stringValue(value["sourceRepo"], "Lien personnalisé", 80),
    sourcePath: stringValue(value["sourcePath"], "", 200),
    sourceUrl,
  };
}

/** Sanitize settings loaded from localStorage or an imported project file. */
export function normalizeWeddingMicrositeDraft(
  raw: unknown,
): WeddingMicrositeDraft {
  const value = isRecord(raw) ? raw : {};
  const customMedia: WeddingMediaAsset[] = [];
  const customIds = new Set<string>();

  if (Array.isArray(value["customMedia"])) {
    for (const item of value["customMedia"].slice(
      0,
      MAX_CUSTOM_WEDDING_MEDIA,
    )) {
      const asset = normalizeCustomMedia(item);
      if (!asset || customIds.has(asset.id)) continue;
      customIds.add(asset.id);
      customMedia.push(asset);
    }
  }

  const availableIds = new Set([
    ...WEDDING_MEDIA_LIBRARY.map((asset) => asset.id),
    ...customMedia.map((asset) => asset.id),
  ]);
  const rawGallery = Array.isArray(value["galleryMediaIds"])
    ? value["galleryMediaIds"]
    : DEFAULT_WEDDING_GALLERY_IDS;
  const galleryMediaIds = Array.from(
    new Set(
      rawGallery
        .filter((id): id is string => typeof id === "string")
        .map((id) => id.trim().slice(0, 80))
        .filter((id) => /^[a-z\d-]+$/i.test(id) && availableIds.has(id)),
    ),
  ).slice(0, MAX_WEDDING_GALLERY_ITEMS);

  const appearance = isRecord(value["invitationAppearance"])
    ? value["invitationAppearance"]
    : {};
  const choose = <T extends string>(
    candidate: unknown,
    options: Record<T, string>,
    fallback: T,
  ): T =>
    typeof candidate === "string" && Object.hasOwn(options, candidate)
      ? (candidate as T)
      : fallback;
  const theme = value["theme"];
  const heroCandidate = stringValue(
    value["heroMediaId"],
    DEFAULT_WEDDING_COVER_ID,
    80,
  );
  const hero = findWeddingMediaById(heroCandidate, customMedia);
  const rsvpDeadline = stringValue(value["rsvpDeadline"], "", 10);

  return {
    collectionStyle: choose<WeddingCollectionStyle>(
      value["collectionStyle"],
      {
        classique: "Classique",
        mediterranee: "Méditerranée",
        jardin: "Jardin",
        contemporain: "Contemporain",
        minimaliste: "Minimaliste",
      },
      "classique",
    ),
    introduction: stringValue(
      value["introduction"],
      "Une journée à partager, des souvenirs à inventer.",
      180,
    ),
    story: stringValue(
      value["story"],
      "Nous avons hâte de vous retrouver. Retrouvez ici les informations essentielles et dites-nous si vous serez des nôtres.",
      1200,
    ),
    practicalInfo: stringValue(
      value["practicalInfo"],
      "Informations d’accès et de stationnement à préciser.",
      2000,
    ),
    menu: stringValue(
      value["menu"],
      "Un repas festif à partager ensemble.",
      2000,
    ),
    privateVenueNotes: stringValue(value["privateVenueNotes"], "", 4000),
    privateMenuNotes: stringValue(value["privateMenuNotes"], "", 4000),
    envelopeColor:
      typeof value["envelopeColor"] === "string" &&
      /^#[0-9a-f]{6}$/i.test(value["envelopeColor"])
        ? value["envelopeColor"]
        : "#d5cbbb",
    invitationAppearance: {
      envelopeStyle: choose(
        appearance["envelopeStyle"],
        ENVELOPE_STYLES,
        "classique",
      ),
      sealStyle: choose(appearance["sealStyle"], SEAL_STYLES, "initiales"),
      fontStyle: choose(appearance["fontStyle"], INVITATION_FONTS, "classique"),
      paperStyle: choose(appearance["paperStyle"], INVITATION_PAPERS, "ivoire"),
      designStyle: choose(
        appearance["designStyle"],
        INVITATION_DESIGNS,
        "cadre",
      ),
    },
    invitationText: stringValue(
      value["invitationText"],
      "Nous avons la joie de vous inviter à célébrer notre mariage.",
      1000,
    ),
    rsvpEmail: stringValue(value["rsvpEmail"], "", 254),
    rsvpDeadline: validIsoDate(rsvpDeadline) ? rsvpDeadline : "",
    theme:
      theme === "sauge" ||
      theme === "nuit" ||
      theme === "papier" ||
      theme === "ocean" ||
      theme === "neutre"
        ? theme
        : "papier",
    heroMediaId:
      hero?.kind === "image" ? heroCandidate : DEFAULT_WEDDING_COVER_ID,
    galleryMediaIds,
    customMedia,
  };
}

export function parseWeddingMicrositeDraft(raw: string | unknown) {
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  const value =
    isRecord(parsed) && isRecord(parsed["draft"]) ? parsed["draft"] : parsed;
  return normalizeWeddingMicrositeDraft(value);
}

export function createWeddingMicrositeProject(
  plan: WeddingPlan,
  draft: WeddingMicrositeDraft,
): WeddingMicrositeProject {
  return {
    kind: "mm-wedding-microsite",
    version: 1,
    plan: mergeWeddingPlan(plan),
    draft: normalizeWeddingMicrositeDraft(draft),
  };
}

export function parseWeddingMicrositeProject(
  raw: string | unknown,
): WeddingMicrositeProject {
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (
    !isRecord(parsed) ||
    parsed["kind"] !== "mm-wedding-microsite" ||
    parsed["version"] !== 1
  ) {
    throw new Error("Ce fichier n’est pas un projet de mini-site reconnu.");
  }
  return {
    kind: "mm-wedding-microsite",
    version: 1,
    plan: mergeWeddingPlan(parsed["plan"]),
    draft: normalizeWeddingMicrositeDraft(parsed["draft"]),
  };
}

export function buildWeddingRsvpMailto(
  email: string,
  coupleNames: string,
  reply: WeddingRsvpReply,
): string | null {
  const recipient = email.trim();
  const name = reply.name.trim().slice(0, 100);
  if (!isValidWeddingEmail(recipient) || !name) return null;

  const [localPart, domain] = recipient.split("@");
  if (!localPart || !domain) return null;
  const encodedRecipient = `${encodeURIComponent(localPart)}@${domain
    .split(".")
    .map((part) => encodeURIComponent(part))
    .join(".")}`;
  const guests = Math.min(12, Math.max(1, Math.round(reply.guests || 1)));
  const names = coupleNames.trim().slice(0, 120) || "vos proches";
  const subject = `Réponse au mariage — ${names}`;
  const body = [
    `Réponse pour : ${names}`,
    `Nom : ${name}`,
    `Présence : ${reply.attendance === "oui" ? "oui" : "non"}`,
    ...(reply.attendance === "oui" ? [`Nombre de personnes : ${guests}`] : []),
    ...(reply.note.trim()
      ? [`Allergies ou message : ${reply.note.trim().slice(0, 500)}`]
      : []),
  ].join("\n");

  return `mailto:${encodedRecipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

function formatInvitationDate(value: string): string {
  if (!validIsoDate(value)) return "Date à confirmer";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function safeAssetUrl(value: string | undefined): string {
  if (!value) return "";
  if (
    /^\/wedding-media\/[a-z\d-]+\.(?:jpe?g|png|webp|mp4|webm|mov)$/i.test(value)
  ) {
    return siteUrl(value);
  }
  return normalizeWeddingMediaUrl(value) ?? "";
}

function invitationImage(asset: WeddingMediaAsset, className = ""): string {
  const src = safeAssetUrl(asset.url);
  if (!src) return "";
  return `<img class="${className}" src="${escapeHtml(src)}" alt="${escapeHtml(asset.alt)}" loading="lazy">`;
}

function invitationGalleryItem(asset: WeddingMediaAsset): string {
  if (asset.kind === "video") {
    const src = safeAssetUrl(asset.url);
    if (!src) return "";
    const poster = safeAssetUrl(asset.poster);
    return `<figure class="gallery-item gallery-video"><video controls playsinline preload="none"${poster ? ` poster="${escapeHtml(poster)}"` : ""} aria-label="${escapeHtml(asset.title)}"><source src="${escapeHtml(src)}" type="${weddingVideoMimeType(asset.url)}">Votre navigateur ne peut pas lire cette vidéo.</video><figcaption>${escapeHtml(asset.title)}</figcaption></figure>`;
  }
  return `<figure class="gallery-item">${invitationImage(asset)}<figcaption>${escapeHtml(asset.title)}</figcaption></figure>`;
}

/** Build the exported, no-backend invitation; media stay hosted at the portfolio origin. */
export function buildWeddingMicrositeHtml(
  planInput: WeddingPlan,
  draftInput: WeddingMicrositeDraft,
): string {
  const plan = mergeWeddingPlan(planInput);
  const draft = normalizeWeddingMicrositeDraft(draftInput);
  const heroCandidate = findWeddingMediaById(
    draft.heroMediaId,
    draft.customMedia,
  );
  const hero =
    heroCandidate?.kind === "image"
      ? heroCandidate
      : findWeddingMediaById(DEFAULT_WEDDING_COVER_ID)!;
  const gallery = draft.galleryMediaIds
    .map((id) => findWeddingMediaById(id, draft.customMedia))
    .filter((asset): asset is WeddingMediaAsset => asset !== undefined)
    .slice(0, MAX_WEDDING_GALLERY_ITEMS);
  const names = plan.coupleNames.trim().slice(0, 120) || "Votre mariage";
  const date = formatInvitationDate(plan.date);
  const venue = plan.venue.trim() || "Lieu à confirmer";
  const theme = WEDDING_MICROSITE_THEMES[draft.theme];
  const email = isValidWeddingEmail(draft.rsvpEmail)
    ? draft.rsvpEmail.trim()
    : "";
  const timeline = calculateWeddingTimeline(plan).filter((entry) =>
    isWeddingMomentPublic(entry.moment),
  );
  const schedule = timeline
    .map(
      ({ moment, startMinute }) =>
        `<li><time>${escapeHtml(formatWeddingTime(startMinute))}</time><div><strong>${escapeHtml(moment.title)}</strong><p>${escapeHtml(moment.description)}</p></div></li>`,
    )
    .join("");
  const galleryMarkup = gallery.map(invitationGalleryItem).join("");
  const heroMarkup = invitationImage(hero, "feature-image");
  const tabletopUrl = escapeHtml(
    safeAssetUrl("/wedding-media/invitation-tabletop.jpg"),
  );
  const deadline = draft.rsvpDeadline
    ? `Réponse souhaitée avant le ${escapeHtml(formatInvitationDate(draft.rsvpDeadline))}.`
    : "Merci de nous répondre dès que possible.";
  const formButton = email
    ? "Préparer ma réponse par e-mail"
    : "Adresse e-mail à renseigner";

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Invitation au mariage de ${escapeHtml(names)}">
  <meta name="theme-color" content="${theme.background}">
  <title>${escapeHtml(names)} — invitation</title>
  ${draft.collectionStyle === "minimaliste" ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap">' : ""}
  <style>
    :root{color-scheme:${draft.theme === "nuit" ? "dark" : "light"};--page:${theme.background};--ink:${theme.foreground};--paper:${theme.surface};--muted:${theme.muted};--accent:${theme.accent}}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--page);color:var(--ink);font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.55}
    .skip{position:absolute;left:-9999px;top:1rem;background:var(--paper);padding:.6rem 1rem}.skip:focus{left:1rem;z-index:10}.shell{width:100%;margin:auto}
    .tablet-stage{display:flex;align-items:center;justify-content:center;min-height:clamp(34rem,75vw,60rem);padding:clamp(1.5rem,7vw,7rem) clamp(.6rem,6vw,6rem);background:#eee8df url("${tabletopUrl}") center / cover no-repeat}
    .tablet{position:relative;width:min(100%,1100px);padding:clamp(10px,1.5vw,21px);border:2px solid #4b4945;border-radius:clamp(24px,3vw,42px);background:linear-gradient(140deg,#171717,#050505 55%,#252525);box-shadow:0 4px 0 #716b62,0 18px 42px #40362c55,0 0 0 8px #ebe5da80}.tablet:before{content:"";position:absolute;left:clamp(3px,.5vw,7px);top:50%;width:5px;height:5px;border-radius:50%;background:#424744}
    .tablet-screen{position:relative;overflow:hidden;min-height:clamp(390px,55vw,720px);border-radius:clamp(14px,1.8vw,26px);background:var(--paper);color:var(--ink);padding:clamp(28px,4.5vw,68px);display:flex;flex-direction:column;align-items:center;text-align:center}.tablet-corner{position:absolute;color:#ada89d;font:clamp(32px,5vw,70px)/1 Georgia,serif;opacity:.68;pointer-events:none}.tl{top:15px;left:20px;transform:rotate(-45deg)}.tr{top:15px;right:20px;transform:scaleX(-1) rotate(-45deg)}.bl{bottom:15px;left:20px;transform:scaleY(-1) rotate(-45deg)}.br{bottom:15px;right:20px;transform:rotate(135deg)}
    .tablet-monogram{max-width:75%;font:italic clamp(1rem,2vw,1.6rem) Georgia,serif;letter-spacing:.08em;opacity:.8;overflow-wrap:anywhere}.tablet-content{width:min(100%,640px);flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(2rem,5vw,4.5rem) 0}.tablet-eyebrow{font:500 clamp(.6rem,1vw,.75rem) Georgia,serif;text-transform:uppercase;letter-spacing:.16em;opacity:.7}.tablet-title{margin:clamp(.8rem,2vw,1.5rem) 0 0;max-width:100%;font:400 clamp(1.8rem,4vw,3.6rem)/1.08 Georgia,serif;letter-spacing:-.045em;overflow-wrap:anywhere}.tablet-ornament{margin:clamp(1rem,2.5vw,2rem) 0;opacity:.45;font:.8rem Georgia,serif}.tablet-message{max-width:460px;white-space:pre-line;font:400 clamp(.75rem,1.1vw,.9rem)/1.7 system-ui,sans-serif;opacity:.8;overflow-wrap:anywhere}.tablet-date{margin:1.2rem 0 0;font:500 .7rem/1.5 Georgia,serif;letter-spacing:.07em;opacity:.75}.tablet-rsvp{position:relative;z-index:1;display:inline-flex;align-items:center;gap:.4rem;min-height:44px;padding:.6rem 1rem;color:inherit;font:500 .75rem Georgia,serif;text-transform:uppercase;letter-spacing:.14em;text-decoration:underline;text-underline-offset:5px}
    .feature-image{display:block;width:100%;max-height:550px;object-fit:cover;border-radius:8px}.eyebrow{margin:0 0 .8rem;font-size:.7rem;letter-spacing:.18em;text-transform:uppercase}
    .section{max-width:1400px;margin:auto;padding:clamp(3rem,8vw,6rem) clamp(1.5rem,4vw,3rem);border-bottom:1px solid color-mix(in srgb,var(--ink) 16%,transparent)}.section h2{margin:.3rem 0 1.2rem;font-family:ui-sans-serif,system-ui,sans-serif;font-size:clamp(2.5rem,6vw,5rem);font-weight:600;letter-spacing:-.05em;line-height:1}.section p{max-width:650px;color:var(--muted)}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin:2rem 0 0}.fact{padding:1.5rem;background:var(--paper);border-radius:12px;min-height:8rem}.fact span{display:block;color:var(--muted);font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}.fact strong{display:block;margin-top:.75rem;font-size:1.3rem;letter-spacing:-.03em}
    .schedule{display:grid;gap:0;padding:0;list-style:none}.schedule li{display:grid;grid-template-columns:4.3rem 1fr;gap:1rem;padding:1.2rem 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}.schedule time{font-variant-numeric:tabular-nums;color:var(--muted);font-size:.85rem}.schedule p{margin:.25rem 0 0;font-size:.85rem}
    .gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem;margin-top:2rem}.gallery-item{margin:0;overflow:hidden;background:var(--paper);border-radius:4px}.gallery-item img,.gallery-item video{display:block;width:100%;height:230px;object-fit:cover;background:#222}.gallery-item figcaption{padding:.75rem .9rem;font-size:.78rem}
    .rsvp{padding:clamp(1.2rem,4vw,2rem);background:var(--paper);border-radius:6px}.rsvp form{display:grid;gap:1rem;max-width:560px}.rsvp label,.rsvp legend{font-size:.8rem;font-weight:600}.rsvp input[type=text],.rsvp select,.rsvp textarea{display:block;width:100%;margin-top:.35rem;padding:.75rem;border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:4px;background:var(--page);color:var(--ink);font:inherit}.rsvp fieldset{display:flex;flex-wrap:wrap;gap:1rem;border:0;padding:0}.rsvp fieldset label{display:flex;align-items:center;gap:.45rem;font-weight:400}.rsvp button{min-height:46px;padding:.7rem 1rem;border:0;border-radius:999px;background:var(--accent);color:var(--page);font:inherit;font-weight:600;cursor:pointer}.rsvp button:disabled{opacity:.55;cursor:not-allowed}.rsvp-note{font-size:.74rem;color:var(--muted)}#rsvp-status{font-size:.85rem}.rsvp a{color:var(--accent)}footer{padding:2rem 0 3rem;color:var(--muted);font-size:.75rem}
    .collection-minimaliste{font-family:"Inter Tight",ui-sans-serif,system-ui,sans-serif}
    .collection-minimaliste .tablet-stage{display:block;min-height:0;padding:0;background:var(--paper)}
    .collection-minimaliste .tablet{max-width:none;width:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
    .collection-minimaliste .tablet:before,.collection-minimaliste .tablet-corner,.collection-minimaliste .tablet-ornament{display:none}
    .collection-minimaliste .tablet-screen{min-height:0;border-radius:0;align-items:flex-start;text-align:left;padding:clamp(3rem,7vw,7rem) clamp(1.5rem,6vw,6rem) 2rem}
    .collection-minimaliste .tablet-monogram{max-width:100%;font:600 clamp(3rem,8vw,7rem)/.95 "Inter Tight",system-ui,sans-serif;letter-spacing:-.06em;opacity:1}
    .collection-minimaliste .tablet-content{width:100%;max-width:760px;align-items:flex-start;padding:2rem 0}.collection-minimaliste .tablet-eyebrow,.collection-minimaliste .tablet-date,.collection-minimaliste .tablet-rsvp{font:500 .75rem/1.5 "Inter Tight",system-ui,sans-serif;letter-spacing:.08em}.collection-minimaliste .tablet-title{font:500 clamp(1.6rem,3vw,2.5rem)/1.1 "Inter Tight",system-ui,sans-serif;letter-spacing:-.04em}.collection-minimaliste .tablet-message{max-width:550px;font-family:"Inter Tight",system-ui,sans-serif}
    .collection-minimaliste .feature-image{border-radius:0;max-height:750px}.collection-minimaliste .section h2{font-family:"Inter Tight",system-ui,sans-serif}.collection-minimaliste .fact,.collection-minimaliste .rsvp,.collection-minimaliste .gallery-item{border-radius:0}.collection-minimaliste .fact{border-top:1px solid #ddd}
    .minimal-nav{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.5rem clamp(1.5rem,6vw,6rem);border-bottom:1px solid #e3e3e3;font:500 .75rem "Inter Tight",system-ui,sans-serif;letter-spacing:.04em}.minimal-nav div{display:flex;gap:1.3rem;flex-wrap:wrap}.minimal-nav a{color:inherit;text-decoration:none}.minimal-nav a:hover{text-decoration:underline}
    /* Minimal editorial composition throughout the public mini-site. */
    .collection-minimaliste .wedding-feature-section{max-width:none;padding:0 0 clamp(3rem,7vw,6rem)}
    .collection-minimaliste .feature-image{width:100%;height:clamp(280px,48vw,720px);max-height:none;object-fit:cover}
    .collection-minimaliste .facts{max-width:1400px;padding:0 clamp(1.5rem,4vw,3rem);margin:3rem auto 0}
    .collection-minimaliste .fact{padding:1rem 0;min-height:0;background:transparent}
    .collection-minimaliste .section:not(.wedding-feature-section){padding-top:clamp(4rem,8vw,8rem);padding-bottom:clamp(4rem,8vw,8rem)}
    .collection-minimaliste .schedule{max-width:850px;margin:3rem auto 0}.collection-minimaliste .schedule li{grid-template-columns:5rem 1fr;padding:1.5rem 0}.collection-minimaliste .schedule strong{font-size:1.2rem;font-weight:500;letter-spacing:-.03em}
    .collection-minimaliste .gallery-item{border:1px solid #eee}.collection-minimaliste .rsvp{padding:0;background:transparent}.collection-minimaliste .rsvp form{max-width:680px}.collection-minimaliste .rsvp input[type=text],.collection-minimaliste .rsvp select,.collection-minimaliste .rsvp textarea{border-radius:0;background:transparent}.collection-minimaliste .rsvp button{border-radius:0;background:var(--ink);color:var(--paper)}
    @media(max-width:600px){.collection-minimaliste .tablet-stage{padding:0}.collection-minimaliste .tablet-screen{min-height:0;padding:3rem 1.5rem 2rem}.collection-minimaliste .tablet-content{padding:1.5rem 0}.collection-minimaliste .minimal-nav{align-items:flex-start}.collection-minimaliste .minimal-nav div{gap:.75rem}.collection-minimaliste .schedule li{grid-template-columns:4rem 1fr}}
    /* Collection layouts share the same content and privacy rules. */
    .collection-mediterranee .tablet-stage{background:var(--page);padding:clamp(2rem,7vw,7rem)}
    .collection-mediterranee .tablet{border:1px solid #c7b59b;border-radius:48% 48% 4px 4px;padding:0;background:var(--paper);box-shadow:none;max-width:780px;overflow:hidden}
    .collection-mediterranee .tablet:before,.collection-mediterranee .tablet-corner{display:none}.collection-mediterranee .tablet-screen{border-radius:0;min-height:630px;padding-top:6rem}.collection-mediterranee .tablet-title{font-family:Georgia,serif;font-style:italic;font-size:clamp(2.5rem,5vw,4.5rem)}
    .collection-jardin .tablet-stage{background:var(--page);padding:clamp(2rem,7vw,7rem)}.collection-jardin .tablet{background:transparent;border:0;border-radius:0;box-shadow:none;max-width:900px;padding:0}.collection-jardin .tablet:before{display:none}.collection-jardin .tablet-screen{border:1px solid #acbba7;border-radius:0;outline:1px solid #cbd6c6;outline-offset:-14px;min-height:620px}.collection-jardin .tablet-corner{color:#778c72;font-size:clamp(45px,7vw,90px)}
    .collection-contemporain .tablet-stage{background:var(--page);padding:clamp(1rem,4vw,4rem)}.collection-contemporain .tablet{width:100%;max-width:1300px;border:0;border-radius:0;padding:0;background:transparent;box-shadow:none}.collection-contemporain .tablet:before,.collection-contemporain .tablet-corner,.collection-contemporain .tablet-ornament{display:none}.collection-contemporain .tablet-screen{align-items:flex-start;text-align:left;border-radius:0;min-height:580px;padding:clamp(2rem,7vw,7rem);border-left:10px solid var(--accent)}.collection-contemporain .tablet-content{align-items:flex-start}.collection-contemporain .tablet-title{font-family:system-ui,sans-serif;font-size:clamp(3rem,7vw,6rem);font-weight:650;line-height:.95}.collection-contemporain .tablet-monogram,.collection-contemporain .tablet-date,.collection-contemporain .tablet-rsvp{font-family:system-ui,sans-serif;font-style:normal}
    /* The collection identity continues beyond the invitation screen. */
    .collection-mediterranee .feature-image{border-radius:46% 46% 2px 2px}.collection-mediterranee .fact{border-radius:0;border-top:1px solid var(--accent)}.collection-mediterranee .section h2{font-family:Georgia,serif;font-weight:400;font-style:italic;letter-spacing:-.04em}.collection-mediterranee .schedule{max-width:800px}.collection-mediterranee .schedule li{padding:1.3rem 0}.collection-mediterranee .gallery-item{border-radius:45% 45% 0 0}
    .collection-jardin .feature-image{border-radius:0;outline:1px solid var(--accent);outline-offset:-12px}.collection-jardin .fact{border-radius:0;border:1px solid var(--accent)}.collection-jardin .section h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.035em}.collection-jardin .schedule{max-width:800px;border-top:1px solid var(--accent)}.collection-jardin .schedule li{padding:1.3rem 0}.collection-jardin .gallery-item{border-radius:0;border:1px solid var(--accent)}
    .collection-contemporain .feature-image{border-radius:0}.collection-contemporain .fact{border-radius:0;border-left:4px solid var(--accent)}.collection-contemporain .section:not(.wedding-feature-section){border-top:2px solid var(--accent);border-bottom:0}.collection-contemporain .section h2{font-family:system-ui,sans-serif;font-weight:700;letter-spacing:-.055em}.collection-contemporain .schedule{max-width:850px}.collection-contemporain .schedule li{grid-template-columns:5rem 1fr;padding:1.3rem 0}.collection-contemporain .gallery-item,.collection-contemporain .rsvp input[type=text],.collection-contemporain .rsvp select,.collection-contemporain .rsvp textarea,.collection-contemporain .rsvp button{border-radius:0}
    @media(max-width:600px){.collection-contemporain .schedule li{grid-template-columns:4rem 1fr}}
    @media(max-width:600px){.tablet-stage{min-height:0;padding:2rem .65rem}.tablet-screen{padding:24px 30px;min-height:430px}.tablet-content{padding:2rem 0}.tablet-corner{font-size:29px}.tl,.bl{left:8px}.tr,.br{right:8px}.gallery-item img,.gallery-item video{height:190px}.schedule li{grid-template-columns:3.4rem 1fr}}
  </style>
</head>
<body class="collection-${draft.collectionStyle}" data-couple="${escapeHtml(names)}">
  <a class="skip" href="#main">Aller au contenu principal</a>
  <div class="shell">
    <main id="main">
      ${draft.collectionStyle === "minimaliste" ? `<nav class="minimal-nav" aria-label="Navigation du mariage"><strong>NOTRE MARIAGE</strong><div><a href="#schedule-heading">Programme</a>${draft.practicalInfo ? '<a href="#practical">Infos pratiques</a>' : ""}<a href="#rsvp">RSVP</a></div></nav>` : ""}
      <section id="top" class="tablet-stage" aria-labelledby="welcome-heading"><div class="tablet"><div class="tablet-screen">
        <span class="tablet-corner tl" aria-hidden="true">❧</span><span class="tablet-corner tr" aria-hidden="true">❧</span><span class="tablet-corner bl" aria-hidden="true">❧</span><span class="tablet-corner br" aria-hidden="true">❧</span>
        <div class="tablet-monogram">${escapeHtml(names)}</div><div class="tablet-content"><p class="tablet-eyebrow">Vous êtes invités</p><h1 id="welcome-heading" class="tablet-title">${escapeHtml(draft.introduction || "Une journée à partager.")}</h1><div class="tablet-ornament" aria-hidden="true">────── ❧ ──────</div><p class="tablet-message">${escapeHtml(draft.story)}</p><p class="tablet-date">${escapeHtml(date)} · ${escapeHtml(plan.ceremonyTime)} · ${escapeHtml(venue)}</p></div><a class="tablet-rsvp" href="#rsvp">RSVP <span aria-hidden="true">↗</span></a>
      </div></div></section>
      <section class="section wedding-feature-section" aria-label="Le mariage">${heroMarkup}<div class="facts"><div class="fact"><span>La date</span><strong>${escapeHtml(date)}</strong></div><div class="fact"><span>Le lieu</span><strong>${escapeHtml(venue)}</strong></div><div class="fact"><span>La cérémonie</span><strong>${escapeHtml(plan.ceremonyTime || "À confirmer")}</strong></div></div></section>
      <section class="section" aria-labelledby="schedule-heading"><p class="eyebrow">Quelques repères</p><h2 id="schedule-heading">Le fil de la journée</h2><ol class="schedule">${schedule || "<li>Le programme sera bientôt précisé.</li>"}</ol></section>
      ${draft.practicalInfo ? `<section id="practical" class="section"><h2>Infos pratiques</h2><p>${escapeHtml(draft.practicalInfo).replace(/\n/g, "<br>")}</p></section>` : ""}
      ${draft.menu ? `<section class="section"><h2>Le menu</h2><p>${escapeHtml(draft.menu).replace(/\n/g, "<br>")}</p></section>` : ""}
      ${galleryMarkup ? `<section class="section" aria-labelledby="gallery-heading"><p class="eyebrow">Images & films</p><h2 id="gallery-heading">Un avant-goût</h2><div class="gallery">${galleryMarkup}</div></section>` : ""}
      <section id="rsvp" class="section" aria-labelledby="rsvp-heading"><p class="eyebrow">Votre réponse</p><h2 id="rsvp-heading">Serez-vous des nôtres&nbsp;?</h2><p>${escapeHtml(deadline)}</p><div class="rsvp"><form id="rsvp-form" data-email="${escapeHtml(email)}"><label for="guest-name">Votre nom<input id="guest-name" name="name" type="text" autocomplete="name" maxlength="100" required></label><fieldset><legend>Votre réponse</legend><label><input name="attendance" type="radio" value="oui" required checked> Oui, avec joie</label><label><input name="attendance" type="radio" value="non" required> Je ne pourrai pas être présent·e</label></fieldset><label for="guest-count">Nombre de personnes<select id="guest-count" name="guests"><option value="1">1 personne</option><option value="2">2 personnes</option><option value="3">3 personnes</option><option value="4">4 personnes</option></select></label><label for="guest-note">Allergies, régime ou petit mot<textarea id="guest-note" name="note" rows="3" maxlength="500"></textarea></label><button type="submit"${email ? "" : " disabled"}>${formButton}</button></form><p id="rsvp-status" aria-live="polite"></p><p class="rsvp-note">La réponse est préparée dans votre messagerie. Ce mini-site ne stocke ni ne centralise les RSVP.</p></div></section>
    </main>
    <footer>Avec affection, ${escapeHtml(names)}. Les médias sont servis depuis le portfolio.</footer>
  </div>
  <script>
    (() => {
      const form = document.getElementById("rsvp-form");
      const status = document.getElementById("rsvp-status");
      if (!form || !status) return;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const email = form.dataset.email || "";
        const [localPart, domain] = email.split("@");
        if (!localPart || !domain) {
          status.textContent = "L’adresse e-mail des mariés n’est pas configurée.";
          return;
        }
        const couple = document.body.dataset.couple || "le mariage";
        const subject = encodeURIComponent("Réponse au mariage — " + couple);
        const guestName = String(data.get("name") || "").trim();
        const attendance = data.get("attendance") === "oui" ? "oui" : "non";
        const guestCount = String(data.get("guests") || "1");
        const note = String(data.get("note") || "").trim();
        const body = [
          "Réponse pour : " + couple,
          "Nom : " + guestName,
          "Présence : " + attendance,
          ...(attendance === "oui" ? ["Nombre de personnes : " + guestCount] : []),
          ...(note ? ["Allergies ou message : " + note] : []),
        ].join("\\n");
        const recipient = encodeURIComponent(localPart) + "@" + domain;
        status.textContent = "Votre messagerie va s’ouvrir pour envoyer la réponse.";
        window.location.href = "mailto:" + recipient + "?subject=" + subject + "&body=" + encodeURIComponent(body);
      });
    })();
  </script>
</body>
</html>`;
}

/** Printable invitation contains only explicitly public invitation content. */
export function buildWeddingInvitationHtml(
  planInput: WeddingPlan,
  draftInput: WeddingMicrositeDraft,
): string {
  const plan = mergeWeddingPlan(planInput);
  const draft = normalizeWeddingMicrositeDraft(draftInput);
  const appearance = draft.invitationAppearance;
  const paper = { ivoire: "#f5f1e8", blanc: "#fff", kraft: "#e0d0b6" }[
    appearance.paperStyle
  ];
  const font = {
    classique: "Georgia, serif",
    moderne:
      draft.collectionStyle === "minimaliste"
        ? '"Inter Tight", Arial, sans-serif'
        : "Arial, sans-serif",
    manuscrite: "cursive",
  }[appearance.fontStyle];
  const border = appearance.designStyle === "cadre" ? "1px solid #c9c1b4" : "0";
  const align = appearance.designStyle === "editorial" ? "left" : "center";
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Faire-part — ${escapeHtml(plan.coupleNames)}</title>${draft.collectionStyle === "minimaliste" ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&display=swap">' : ""}<style>@page{size:A5;margin:0}*{box-sizing:border-box}body{margin:0;background:${paper};color:#292824;font-family:${font}}.card{min-height:210mm;max-width:148mm;margin:auto;padding:18mm;display:flex;flex-direction:column;justify-content:center;text-align:${align};border:${border}}h1{font-size:38pt;font-weight:normal;margin:15mm 0 8mm}p{font-size:13pt;line-height:1.6;white-space:pre-wrap}.eyebrow{font:10pt sans-serif;letter-spacing:.2em;text-transform:uppercase}button{margin:1rem}@media print{button{display:none}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><button type="button" onclick="window.print()">Imprimer / enregistrer en PDF</button><main class="card"><p class="eyebrow">Vous êtes invités</p><h1>${escapeHtml(plan.coupleNames || "Votre mariage")}</h1><p>${escapeHtml(draft.invitationText)}</p><p>${escapeHtml(formatInvitationDate(plan.date))}<br>${escapeHtml(plan.ceremonyTime)} · ${escapeHtml(plan.venue || "Lieu à confirmer")}</p></main></body></html>`;
}
