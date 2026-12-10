import { siteUrl } from "@/lib/seo";
import {
  calculateWeddingTimeline,
  formatWeddingTime,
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

export type WeddingMicrositeDraft = {
  introduction: string;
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
    introduction: "Une journée à partager, des souvenirs à inventer.",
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

  const theme = value["theme"];
  const heroCandidate = stringValue(
    value["heroMediaId"],
    DEFAULT_WEDDING_COVER_ID,
    80,
  );
  const hero = findWeddingMediaById(heroCandidate, customMedia);
  const rsvpDeadline = stringValue(value["rsvpDeadline"], "", 10);

  return {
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
    rsvpEmail: stringValue(value["rsvpEmail"], "", 254),
    rsvpDeadline: validIsoDate(rsvpDeadline) ? rsvpDeadline : "",
    theme:
      theme === "sauge" || theme === "nuit" || theme === "papier"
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
  const timeline = calculateWeddingTimeline(plan).filter(
    (entry) => entry.moment.section !== "préparatifs",
  );
  const schedule = timeline
    .map(
      ({ moment, startMinute }) =>
        `<li><time>${escapeHtml(formatWeddingTime(startMinute))}</time><div><strong>${escapeHtml(moment.title)}</strong><p>${escapeHtml(moment.description)}</p></div></li>`,
    )
    .join("");
  const galleryMarkup = gallery.map(invitationGalleryItem).join("");
  const heroMarkup = invitationImage(hero, "hero-image");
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
  <style>
    :root{color-scheme:${draft.theme === "nuit" ? "dark" : "light"};--page:${theme.background};--ink:${theme.foreground};--paper:${theme.surface};--muted:${theme.muted};--accent:${theme.accent}}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--page);color:var(--ink);font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;line-height:1.55}
    .skip{position:absolute;left:-9999px;top:1rem;background:var(--paper);padding:.6rem 1rem}.skip:focus{left:1rem;z-index:10}.shell{width:min(100% - 2rem,880px);margin:auto}
    .masthead{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1.2rem 0;font-size:.75rem;letter-spacing:.14em;text-transform:uppercase}.masthead a{color:inherit;text-decoration:none}
    .hero{position:relative;display:grid;align-items:end;min-height:min(72vh,690px);overflow:hidden;background:#333;border-radius:6px;color:#fff}.hero-image,.hero-shade{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hero-shade{background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.08) 75%)}.hero-copy{position:relative;z-index:1;max-width:720px;padding:clamp(1.5rem,6vw,4.5rem)}
    .eyebrow{margin:0 0 .8rem;font-size:.7rem;letter-spacing:.18em;text-transform:uppercase}.hero h1{margin:0;font-family:Georgia,"Times New Roman",serif;font-size:clamp(3rem,11vw,7rem);font-weight:400;letter-spacing:-.055em;line-height:.95}.hero-meta{margin:1.2rem 0 0;font-size:.95rem}.button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin-top:1.6rem;padding:.7rem 1.15rem;border:1px solid currentColor;border-radius:999px;color:inherit;text-decoration:none;font-size:.82rem}
    .section{padding:clamp(3rem,8vw,6rem) 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 16%,transparent)}.section h2{margin:.3rem 0 1.2rem;font-family:Georgia,"Times New Roman",serif;font-size:clamp(2.2rem,6vw,4rem);font-weight:400;letter-spacing:-.04em;line-height:1}.section p{max-width:650px;color:var(--muted)}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin:2rem 0 0}.fact{padding:1.2rem;background:var(--paper);border-radius:4px}.fact span{display:block;color:var(--muted);font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}.fact strong{display:block;margin-top:.45rem;font-size:.95rem}
    .schedule{display:grid;gap:0;padding:0;list-style:none}.schedule li{display:grid;grid-template-columns:4.3rem 1fr;gap:1rem;padding:1.2rem 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}.schedule time{font-variant-numeric:tabular-nums;color:var(--muted);font-size:.85rem}.schedule p{margin:.25rem 0 0;font-size:.85rem}
    .gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem;margin-top:2rem}.gallery-item{margin:0;overflow:hidden;background:var(--paper);border-radius:4px}.gallery-item img,.gallery-item video{display:block;width:100%;height:230px;object-fit:cover;background:#222}.gallery-item figcaption{padding:.75rem .9rem;font-size:.78rem}
    .rsvp{padding:clamp(1.2rem,4vw,2rem);background:var(--paper);border-radius:6px}.rsvp form{display:grid;gap:1rem;max-width:560px}.rsvp label,.rsvp legend{font-size:.8rem;font-weight:600}.rsvp input[type=text],.rsvp select,.rsvp textarea{display:block;width:100%;margin-top:.35rem;padding:.75rem;border:1px solid color-mix(in srgb,var(--ink) 22%,transparent);border-radius:4px;background:var(--page);color:var(--ink);font:inherit}.rsvp fieldset{display:flex;flex-wrap:wrap;gap:1rem;border:0;padding:0}.rsvp fieldset label{display:flex;align-items:center;gap:.45rem;font-weight:400}.rsvp button{min-height:46px;padding:.7rem 1rem;border:0;border-radius:999px;background:var(--accent);color:var(--page);font:inherit;font-weight:600;cursor:pointer}.rsvp button:disabled{opacity:.55;cursor:not-allowed}.rsvp-note{font-size:.74rem;color:var(--muted)}#rsvp-status{font-size:.85rem}.rsvp a{color:var(--accent)}footer{padding:2rem 0 3rem;color:var(--muted);font-size:.75rem}
    @media(max-width:560px){.shell{width:min(100% - 1.1rem,880px)}.hero{min-height:68vh}.gallery-item img,.gallery-item video{height:190px}.schedule li{grid-template-columns:3.4rem 1fr}}
  </style>
</head>
<body data-couple="${escapeHtml(names)}">
  <a class="skip" href="#main">Aller au contenu principal</a>
  <div class="shell">
    <header class="masthead"><a href="#top">Invitation</a><span>${escapeHtml(date)}</span></header>
    <main id="main">
      <section id="top" class="hero" aria-labelledby="couple-name">
        ${heroMarkup}<div class="hero-shade" aria-hidden="true"></div>
        <div class="hero-copy"><p class="eyebrow">Vous êtes invités</p><h1 id="couple-name">${escapeHtml(names)}</h1><p class="hero-meta">${escapeHtml(date)} · ${escapeHtml(venue)}</p><a class="button" href="#rsvp">Répondre à l’invitation</a></div>
      </section>
      <section class="section" aria-labelledby="welcome-heading"><p class="eyebrow">Le plaisir de vous retrouver</p><h2 id="welcome-heading">${escapeHtml(draft.introduction)}</h2><p>${escapeHtml(draft.story).replace(/\n/g, "<br>")}</p><div class="facts"><div class="fact"><span>La date</span><strong>${escapeHtml(date)}</strong></div><div class="fact"><span>Le lieu</span><strong>${escapeHtml(venue)}</strong></div><div class="fact"><span>La cérémonie</span><strong>${escapeHtml(plan.ceremonyTime || "À confirmer")}</strong></div></div></section>
      <section class="section" aria-labelledby="schedule-heading"><p class="eyebrow">Quelques repères</p><h2 id="schedule-heading">Le fil de la journée</h2><ol class="schedule">${schedule || "<li>Le programme sera bientôt précisé.</li>"}</ol></section>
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
