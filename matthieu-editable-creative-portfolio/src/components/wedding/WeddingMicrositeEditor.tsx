import {
  applyWeddingCollection,
  WEDDING_COLLECTION_PRESETS,
  type WeddingCollectionId,
} from "@/lib/wedding-collections";
import { ArrowDownToLine, Film, ImagePlus, Search, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FormEvent, ReactNode } from "react";
import {
  buildWeddingMicrositeHtml,
  buildWeddingInvitationHtml,
  buildWeddingRsvpMailto,
  createDefaultWeddingMicrositeDraft,
  createWeddingMicrositeProject,
  isValidWeddingEmail,
  MAX_CUSTOM_WEDDING_MEDIA,
  MAX_WEDDING_GALLERY_ITEMS,
  normalizeWeddingMediaUrl,
  parseWeddingMicrositeDraft,
  parseWeddingMicrositeProject,
  weddingVideoMimeType,
  WEDDING_MICROSITE_STORAGE_KEY,
  WEDDING_MICROSITE_THEMES,
} from "@/lib/wedding-microsite";
import {
  DEFAULT_WEDDING_COVER_ID,
  findWeddingMediaById,
  WEDDING_MEDIA_LIBRARY,
  type WeddingMediaAsset,
  type WeddingMediaKind,
} from "@/lib/wedding-media";
import {
  formatWeddingTime,
  isWeddingMomentPublic,
  type WeddingMoment,
  type WeddingPlan,
  type WeddingTimelineEntry,
} from "@/lib/wedding-timeline";

const fieldClassName =
  "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-hidden transition-colors placeholder:text-muted-foreground focus:border-foreground focus:ring-2 focus:ring-ring/30";
const smallButtonClassName =
  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

type EditorPanel = "content" | "media" | "rsvp" | "invitation";
type MediaFilter = "all" | WeddingMediaKind;

type WeddingMicrositeEditorProps = {
  plan: WeddingPlan;
  timeline: WeddingTimelineEntry[];
  onImportPlan: (plan: WeddingPlan) => void;
  onUpdatePlan?: (patch: Partial<WeddingPlan>) => void;
  onUpdateMoment?: (id: string, patch: Partial<WeddingMoment>) => void;
  details?: ReactNode;
  timelineEditor?: ReactNode;
};

function formatInvitationDate(value: string): string {
  if (!value) return "Date à confirmer";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Date à confirmer";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function slugify(value: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "invitation"
  );
}

function downloadTextFile(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function WeddingMicrositeEditor({
  plan,
  timeline,
  onImportPlan,
  onUpdatePlan,
  onUpdateMoment,
  details,
  timelineEditor,
}: WeddingMicrositeEditorProps) {
  const [draft, setDraft] = useState(createDefaultWeddingMicrositeDraft);
  const [ready, setReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState(
    "Chargement du brouillon…",
  );
  const [panel, setPanel] = useState<EditorPanel>("content");
  const [editInPlace, setEditInPlace] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const openPanel = (which: "settings" | "timeline") => {
    if (which === "settings") setShowTools(true);
    else setShowTimeline(true);
    window.setTimeout(
      () =>
        document
          .getElementById(
            which === "settings"
              ? "wedding-editor-panel"
              : "wedding-timeline-panel",
          )
          ?.scrollIntoView?.({ behavior: "smooth", block: "start" }),
      0,
    );
  };
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [mediaSearch, setMediaSearch] = useState("");
  const [mediaMessage, setMediaMessage] = useState("");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaPosterUrl, setMediaPosterUrl] = useState("");
  const [mediaKind, setMediaKind] = useState<WeddingMediaKind>("image");
  const [rsvpHref, setRsvpHref] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState("");
  const importInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY);
      if (saved) setDraft(parseWeddingMicrositeDraft(saved));
    } catch {
      setStorageStatus(
        "Le brouillon local n’a pas pu être lu. Vous pouvez importer une copie JSON.",
      );
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        WEDDING_MICROSITE_STORAGE_KEY,
        JSON.stringify(draft),
      );
      setStorageStatus("Brouillon enregistré sur cet appareil.");
    } catch {
      setStorageStatus(
        "La sauvegarde locale a échoué. Exportez le projet JSON avant de quitter.",
      );
    }
  }, [draft, ready]);

  const media = useMemo(
    () => [...WEDDING_MEDIA_LIBRARY, ...draft.customMedia],
    [draft.customMedia],
  );
  const heroMedia = useMemo(() => {
    const selected = findWeddingMediaById(draft.heroMediaId, draft.customMedia);
    return selected?.kind === "image"
      ? selected
      : findWeddingMediaById(DEFAULT_WEDDING_COVER_ID)!;
  }, [draft.customMedia, draft.heroMediaId]);
  const galleryMedia = useMemo(
    () =>
      draft.galleryMediaIds
        .map((id) => findWeddingMediaById(id, draft.customMedia))
        .filter((asset): asset is WeddingMediaAsset => asset !== undefined)
        .slice(0, MAX_WEDDING_GALLERY_ITEMS),
    [draft.customMedia, draft.galleryMediaIds],
  );
  const visibleMedia = useMemo(() => {
    const query = mediaSearch.trim().toLocaleLowerCase("fr-FR");
    return media.filter((asset) => {
      const matchesKind = mediaFilter === "all" || asset.kind === mediaFilter;
      const haystack =
        `${asset.title} ${asset.category} ${asset.sourceRepo}`.toLocaleLowerCase(
          "fr-FR",
        );
      return matchesKind && (!query || haystack.includes(query));
    });
  }, [media, mediaFilter, mediaSearch]);
  const guestMoments = useMemo(
    () => timeline.filter((entry) => isWeddingMomentPublic(entry.moment)),
    [timeline],
  );
  const emailReady = isValidWeddingEmail(draft.rsvpEmail);
  const invitationDate = formatInvitationDate(plan.date);
  const invitationNames = plan.coupleNames.trim() || "Vos prénoms";
  const invitationVenue = plan.venue.trim() || "Lieu à préciser";
  const theme = WEDDING_MICROSITE_THEMES[draft.theme];

  const updateDraft = (patch: Partial<typeof draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setRsvpHref("");
    setRsvpStatus("");
  };

  const toggleGalleryAsset = (asset: WeddingMediaAsset) => {
    const alreadySelected = draft.galleryMediaIds.includes(asset.id);
    if (
      !alreadySelected &&
      draft.galleryMediaIds.length >= MAX_WEDDING_GALLERY_ITEMS
    ) {
      setMediaMessage(
        `La galerie peut contenir ${MAX_WEDDING_GALLERY_ITEMS} médias au maximum.`,
      );
      return;
    }
    setMediaMessage("");
    setDraft((current) => ({
      ...current,
      galleryMediaIds: alreadySelected
        ? current.galleryMediaIds.filter((id) => id !== asset.id)
        : [...current.galleryMediaIds, asset.id],
    }));
  };

  const addCustomMedia = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (draft.customMedia.length >= MAX_CUSTOM_WEDDING_MEDIA) {
      setMediaMessage(
        `La bibliothèque locale peut contenir ${MAX_CUSTOM_WEDDING_MEDIA} médias personnalisés au maximum.`,
      );
      return;
    }
    const url = normalizeWeddingMediaUrl(mediaUrl);
    if (!url) {
      setMediaMessage("Saisissez une URL HTTPS directe vers un média public.");
      return;
    }
    const poster =
      mediaKind === "video" && mediaPosterUrl.trim()
        ? normalizeWeddingMediaUrl(mediaPosterUrl)
        : null;
    if (mediaKind === "video" && mediaPosterUrl.trim() && !poster) {
      setMediaMessage("L’affiche vidéo doit aussi être une URL HTTPS valide.");
      return;
    }
    const randomId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const title = mediaTitle.trim().slice(0, 100);
    const asset: WeddingMediaAsset = {
      id: `user-${randomId}`,
      kind: mediaKind,
      title,
      alt: title,
      category: "Ajout personnel",
      url,
      ...(poster ? { poster } : {}),
      sourceRepo: "Lien personnalisé",
      sourcePath: "",
      sourceUrl: url,
    };
    const galleryMediaIds = draft.galleryMediaIds.includes(asset.id)
      ? draft.galleryMediaIds
      : draft.galleryMediaIds.length < MAX_WEDDING_GALLERY_ITEMS
        ? [...draft.galleryMediaIds, asset.id]
        : draft.galleryMediaIds;
    setDraft((current) => ({
      ...current,
      customMedia: [...current.customMedia, asset],
      galleryMediaIds,
    }));
    setMediaTitle("");
    setMediaUrl("");
    setMediaPosterUrl("");
    setMediaMessage("Média ajouté à la bibliothèque.");
  };

  const downloadHtml = () => {
    downloadTextFile(
      `${slugify(plan.coupleNames || "mariage")}.html`,
      buildWeddingMicrositeHtml(plan, draft),
      "text/html;charset=utf-8",
    );
  };

  const downloadProject = () => {
    const project = createWeddingMicrositeProject(plan, draft);
    downloadTextFile(
      `${slugify(plan.coupleNames || "mariage")}-projet.json`,
      JSON.stringify(project, null, 2),
      "application/json",
    );
  };

  const importProject = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const project = parseWeddingMicrositeProject(await file.text());
      onImportPlan(project.plan);
      setDraft(project.draft);
      setMediaMessage(
        "Projet importé. Vérifiez les médias et votre adresse RSVP.",
      );
      setStorageStatus("Projet importé dans ce navigateur.");
    } catch {
      setStorageStatus(
        "Ce fichier ne contient pas un projet de mini-site valide.",
      );
    } finally {
      input.value = "";
    }
  };

  const submitPreviewRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const href = buildWeddingRsvpMailto(draft.rsvpEmail, plan.coupleNames, {
      name: String(values.get("guest-name") ?? ""),
      attendance: values.get("attendance") === "oui" ? "oui" : "non",
      guests: Number(values.get("guests") ?? 1),
      note: String(values.get("note") ?? ""),
    });
    if (!href) {
      setRsvpHref("");
      setRsvpStatus(
        "Renseignez un e-mail de réponse valide dans le panneau RSVP.",
      );
      return;
    }
    setRsvpHref(href);
    setRsvpStatus(
      "La réponse est prête à être envoyée depuis votre messagerie.",
    );
  };

  return (
    <section
      id="mini-site-rsvp"
      aria-labelledby="microsite-heading"
      className="py-8"
    >
      <div className="sticky top-0 z-40 mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background/95 px-2 py-3 backdrop-blur print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <h1
            id="microsite-heading"
            className="mr-2 text-sm font-semibold tracking-tight"
          >
            Votre atelier mariage{" "}
            <span className="hidden text-muted-foreground sm:inline">
              / votre mini-site
            </span>
          </h1>
          <button
            type="button"
            aria-pressed={editInPlace}
            onClick={() => setEditInPlace(!editInPlace)}
            className={
              editInPlace
                ? smallButtonClassName
                : "inline-flex min-h-9 items-center rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background"
            }
          >
            {editInPlace ? "Voir comme un invité" : "Modifier sur place"}
          </button>
          <button
            type="button"
            onClick={() => openPanel("settings")}
            className={smallButtonClassName}
          >
            Réglages & faire-part
          </button>
          {timelineEditor && (
            <button
              type="button"
              onClick={() => openPanel("timeline")}
              className={smallButtonClassName}
            >
              Timeline privée
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadHtml}
            className={smallButtonClassName}
          >
            <ArrowDownToLine aria-hidden="true" className="h-3.5 w-3.5" />{" "}
            Télécharger le mini-site
          </button>
          <button
            type="button"
            onClick={downloadProject}
            className={smallButtonClassName}
          >
            Projet JSON
          </button>
          <button
            type="button"
            onClick={() => importInput.current?.click()}
            className={smallButtonClassName}
          >
            Importer
          </button>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            aria-label="Importer un projet de mini-site au format JSON"
            className="sr-only"
            onChange={(event) => void importProject(event)}
          />
        </div>
      </div>
      <details className="mb-2 px-2 text-xs leading-relaxed text-muted-foreground print:hidden">
        <summary className="cursor-pointer py-2">
          Sauvegarde locale et confidentialité
        </summary>
        <p>
          {storageStatus} Les notes privées restent dans ce navigateur et dans
          les fichiers JSON ; ne partagez pas ces fichiers avec les invités. Le
          RSVP prépare un e-mail, sans centraliser les réponses. Le mini-site
          HTML doit être hébergé.
        </p>
      </details>

      <details className="mb-4 rounded-lg border border-border px-4 py-3 text-xs leading-relaxed print:hidden">
        <summary className="cursor-pointer font-medium">
          Vérifier ce qui sera partagé
        </summary>
        <p className="mt-3 text-muted-foreground">
          Le mini-site invité contiendra {guestMoments.length} moment
          {guestMoments.length > 1 ? "s" : ""} visible
          {guestMoments.length > 1 ? "s" : ""} et les contenus publics affichés
          en mode invité. Les moments masqués et les notes privées ne sont pas
          inclus dans le HTML invité ni le faire-part.
        </p>
        <p className="mt-2 text-muted-foreground">
          Le fichier projet JSON contient les notes privées : ne le partagez pas
          avec vos invités. La sauvegarde dans ce navigateur n’est pas chiffrée
          et le mini-site téléchargé n’est pas protégé par mot de passe.
        </p>
      </details>

      <div className="flex flex-col gap-6 print:block">
        <div
          id="wedding-editor-panel"
          className={`${showTools ? "block" : "hidden"} order-2 w-full min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6 print:hidden`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-medium">Réglages du mini-site</h2>
            <button
              type="button"
              onClick={() => setShowTools(false)}
              className={smallButtonClassName}
            >
              Fermer
            </button>
          </div>
          {details}
          <nav
            id="wedding-media-settings"
            aria-label="Réglages du mini-site"
            className="mb-5 flex flex-wrap gap-2 border-b border-border pb-4"
          >
            {[
              ["content", "Contenu"],
              ["media", `Bibliothèque · ${media.length}`],
              ["rsvp", "RSVP"],
              ["invitation", "Faire-part"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={panel === value}
                onClick={() => setPanel(value as EditorPanel)}
                className={`min-h-9 rounded-full px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${panel === value ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:bg-muted"}`}
              >
                {label}
              </button>
            ))}
          </nav>

          {panel === "content" && (
            <div className="space-y-5">
              <label className="block text-xs font-medium text-muted-foreground">
                Phrase d’accueil
                <input
                  type="text"
                  maxLength={180}
                  value={draft.introduction}
                  onChange={(event) =>
                    updateDraft({ introduction: event.target.value })
                  }
                  className={fieldClassName}
                />
              </label>
              <label className="block text-xs font-medium text-muted-foreground">
                Votre mot aux invités
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={draft.story}
                  onChange={(event) =>
                    updateDraft({ story: event.target.value })
                  }
                  className={`${fieldClassName} resize-y leading-relaxed`}
                />
              </label>
              <fieldset>
                <legend className="text-xs font-medium text-muted-foreground">
                  Collection
                </legend>
                <p className="mt-2 text-xs text-muted-foreground">
                  Changer de collection remplace les styles de l’enveloppe, du
                  faire-part et du mini-site, sans modifier vos contenus ni vos
                  notes.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    Object.keys(
                      WEDDING_COLLECTION_PRESETS,
                    ) as WeddingCollectionId[]
                  ).map((id) => (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={draft.collectionStyle === id}
                      className={smallButtonClassName}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Appliquer la collection ${WEDDING_COLLECTION_PRESETS[id].name} ? Vos choix de style seront remplacés ; vos contenus seront conservés.`,
                          )
                        )
                          setDraft((current) =>
                            applyWeddingCollection(current, id),
                          );
                      }}
                    >
                      {WEDDING_COLLECTION_PRESETS[id].name}
                      {draft.collectionStyle === id ? " · sélectionnée" : ""}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-xs font-medium text-muted-foreground">
                  Ambiance du mini-site
                </legend>
                <div className="mt-2 grid gap-2">
                  {Object.entries(WEDDING_MICROSITE_THEMES).map(
                    ([value, option]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={draft.theme === value}
                        onClick={() =>
                          updateDraft({ theme: value as typeof draft.theme })
                        }
                        className="flex min-h-12 items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 rounded-full border border-border"
                          style={{ backgroundColor: option.background }}
                        />
                        <span>
                          <span className="block font-medium text-foreground">
                            {option.label}
                          </span>
                          <span className="block text-muted-foreground">
                            {draft.theme === value ? "Sélectionné" : "Choisir"}
                          </span>
                        </span>
                      </button>
                    ),
                  )}
                </div>
              </fieldset>
              <div className="rounded-lg bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
                Les prénoms, la date, le lieu et les horaires viennent de votre
                configuration du jour J. Modifiez-les dans « Quelques repères »
                ou dans la timeline.
              </div>
            </div>
          )}

          {panel === "invitation" && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium">
                Votre faire-part à imprimer
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Personnalisez le texte ; les prénoms, la date, le lieu et le
                style du faire-part sont repris de votre création. Le fichier
                HTML s’ouvre dans votre navigateur pour être imprimé ou
                enregistré en PDF.
              </p>
              <label className="block text-xs font-medium text-muted-foreground">
                Texte du faire-part
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={draft.invitationText}
                  onChange={(event) =>
                    updateDraft({ invitationText: event.target.value })
                  }
                  className={fieldClassName}
                />
              </label>
              <div
                className="rounded-lg p-6 text-center"
                style={{
                  background: {
                    ivoire: "#f5f1e8",
                    blanc: "#fff",
                    kraft: "#e0d0b6",
                  }[draft.invitationAppearance.paperStyle],
                  color: "#292824",
                  border:
                    draft.invitationAppearance.designStyle === "cadre"
                      ? "1px solid #c9c1b4"
                      : "1px solid transparent",
                  textAlign:
                    draft.invitationAppearance.designStyle === "editorial"
                      ? "left"
                      : "center",
                  fontFamily: {
                    classique: "Georgia, serif",
                    moderne: "Arial, sans-serif",
                    manuscrite: "cursive",
                  }[draft.invitationAppearance.fontStyle],
                }}
              >
                <p className="text-[10px] uppercase tracking-widest">
                  Vous êtes invités
                </p>
                <p className="my-4 text-3xl">{invitationNames}</p>
                <p className="whitespace-pre-line text-xs leading-relaxed">
                  {draft.invitationText}
                </p>
                <p className="mt-4 text-xs">
                  {invitationDate}
                  <br />
                  {plan.ceremonyTime} · {invitationVenue}
                </p>
              </div>
              <button
                type="button"
                className={smallButtonClassName}
                onClick={() =>
                  downloadTextFile(
                    `${slugify(plan.coupleNames || "mariage")}-faire-part.html`,
                    buildWeddingInvitationHtml(plan, draft),
                    "text/html;charset=utf-8",
                  )
                }
              >
                Télécharger le faire-part à imprimer
              </button>
            </div>
          )}

          {panel === "media" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-medium">Bibliothèque média</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {
                      WEDDING_MEDIA_LIBRARY.filter(
                        (asset) => asset.kind === "image",
                      ).length
                    }{" "}
                    images ·{" "}
                    {
                      WEDDING_MEDIA_LIBRARY.filter(
                        (asset) => asset.kind === "video",
                      ).length
                    }{" "}
                    vidéos · {galleryMedia.length}/{MAX_WEDDING_GALLERY_ITEMS}{" "}
                    dans la galerie
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Ces images sont des bases d’inspiration ; vérifiez les droits
                avant toute diffusion.
              </p>
              <label
                htmlFor="wedding-media-search"
                className="block text-xs font-medium text-muted-foreground"
              >
                Rechercher dans la bibliothèque
                <span className="relative mt-1.5 block">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="wedding-media-search"
                    type="search"
                    value={mediaSearch}
                    onChange={(event) => setMediaSearch(event.target.value)}
                    placeholder="Titre, catégorie ou dépôt…"
                    className={`${fieldClassName} pl-9`}
                  />
                </span>
              </label>
              <div
                className="flex flex-wrap gap-2"
                aria-label="Filtrer les médias"
              >
                {(
                  [
                    ["all", "Tout"],
                    ["image", "Images"],
                    ["video", "Vidéos"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={mediaFilter === value}
                    onClick={() => setMediaFilter(value)}
                    className={`${smallButtonClassName} ${mediaFilter === value ? "bg-foreground text-background" : "text-muted-foreground"}`}
                  >
                    {value === "video" ? (
                      <Film aria-hidden="true" className="h-3.5 w-3.5" />
                    ) : value === "image" ? (
                      <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />
                    ) : null}
                    {label}
                  </button>
                ))}
              </div>
              {mediaMessage && (
                <p role="status" className="text-xs text-muted-foreground">
                  {mediaMessage}
                </p>
              )}
              <ul className="grid max-h-[34rem] grid-cols-2 gap-3 overflow-auto pr-1">
                {visibleMedia.map((asset) => {
                  const isCover = draft.heroMediaId === asset.id;
                  const inGallery = draft.galleryMediaIds.includes(asset.id);
                  return (
                    <li key={asset.id}>
                      <article className="overflow-hidden rounded-lg border border-border bg-background">
                        {asset.kind === "video" ? (
                          <div className="relative aspect-[4/3] bg-muted">
                            {asset.poster && (
                              <img
                                src={asset.poster}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-1 text-[10px] text-white">
                              <Film aria-hidden="true" className="h-3 w-3" />{" "}
                              Vidéo
                            </span>
                          </div>
                        ) : (
                          <img
                            src={asset.url}
                            alt={asset.alt}
                            loading="lazy"
                            className="aspect-[4/3] w-full bg-muted object-cover"
                          />
                        )}
                        <div className="space-y-2 p-2.5">
                          <div>
                            <h4
                              className="line-clamp-1 text-xs font-medium"
                              title={asset.title}
                            >
                              {asset.title}
                            </h4>
                            <p
                              className="mt-0.5 line-clamp-1 text-[10px] text-muted-foreground"
                              title={asset.sourceRepo}
                            >
                              {asset.category} · {asset.sourceRepo}
                            </p>
                          </div>
                          {asset.kind === "image" && (
                            <button
                              type="button"
                              aria-label={`${isCover ? "Couverture choisie" : "Utiliser « " + asset.title + " » comme couverture"}`}
                              onClick={() => {
                                setDraft((current) => ({
                                  ...current,
                                  heroMediaId: asset.id,
                                }));
                                setMediaMessage("");
                              }}
                              className={`${smallButtonClassName} w-full ${isCover ? "bg-foreground text-background" : "text-muted-foreground"}`}
                            >
                              {isCover
                                ? "Couverture choisie"
                                : "Choisir la couverture"}
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`${inGallery ? "Retirer" : "Ajouter"} « ${asset.title} » ${inGallery ? "de" : "à"} la galerie`}
                            aria-pressed={inGallery}
                            onClick={() => toggleGalleryAsset(asset)}
                            className={`${smallButtonClassName} w-full ${inGallery ? "bg-muted" : "text-muted-foreground"}`}
                          >
                            {inGallery
                              ? "Dans la galerie · retirer"
                              : "Ajouter à la galerie"}
                          </button>
                          <a
                            href={asset.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-center text-[10px] text-muted-foreground underline underline-offset-2"
                          >
                            {asset.sourceRepo ===
                            "Visuels fournis · inspiration"
                              ? "Voir le visuel"
                              : "Voir la source"}
                          </a>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
              {visibleMedia.length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                  Aucun média ne correspond à cette recherche.
                </p>
              )}
              <form
                onSubmit={addCustomMedia}
                className="space-y-3 rounded-lg border border-dashed border-border p-4"
              >
                <div>
                  <h4 className="text-xs font-medium">
                    Ajouter un média par URL HTTPS
                  </h4>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Utilisez une URL directe publique. Le fichier restera
                    hébergé par son service d’origine.
                  </p>
                </div>
                <label className="block text-xs text-muted-foreground">
                  Nom du média
                  <input
                    value={mediaTitle}
                    onChange={(event) => setMediaTitle(event.target.value)}
                    required
                    maxLength={100}
                    className={fieldClassName}
                  />
                </label>
                <label className="block text-xs text-muted-foreground">
                  Type
                  <select
                    value={mediaKind}
                    onChange={(event) =>
                      setMediaKind(event.target.value as WeddingMediaKind)
                    }
                    className={fieldClassName}
                  >
                    <option value="image">Image</option>
                    <option value="video">Vidéo</option>
                  </select>
                </label>
                <label className="block text-xs text-muted-foreground">
                  URL directe du média
                  <input
                    value={mediaUrl}
                    onChange={(event) => setMediaUrl(event.target.value)}
                    required
                    type="url"
                    placeholder="https://…/photo.jpg ou vidéo.mp4"
                    className={fieldClassName}
                  />
                </label>
                {mediaKind === "video" && (
                  <label className="block text-xs text-muted-foreground">
                    URL de l’affiche (facultatif)
                    <input
                      value={mediaPosterUrl}
                      onChange={(event) =>
                        setMediaPosterUrl(event.target.value)
                      }
                      type="url"
                      placeholder="https://…/affiche.jpg"
                      className={fieldClassName}
                    />
                  </label>
                )}
                <button type="submit" className={smallButtonClassName}>
                  <ImagePlus aria-hidden="true" className="h-3.5 w-3.5" />{" "}
                  Ajouter à la bibliothèque
                </button>
              </form>
            </div>
          )}

          {panel === "rsvp" && (
            <div className="space-y-5">
              <label className="block text-xs font-medium text-muted-foreground">
                E-mail des mariés pour recevoir les réponses
                <input
                  type="email"
                  autoComplete="email"
                  value={draft.rsvpEmail}
                  onChange={(event) =>
                    updateDraft({ rsvpEmail: event.target.value })
                  }
                  placeholder="vous@example.fr"
                  className={fieldClassName}
                />
              </label>
              <label className="block text-xs font-medium text-muted-foreground">
                Date limite de réponse
                <input
                  type="date"
                  value={draft.rsvpDeadline}
                  onChange={(event) =>
                    updateDraft({ rsvpDeadline: event.target.value })
                  }
                  className={fieldClassName}
                />
              </label>
              <p className="rounded-lg bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground">
                L’adresse ci-dessus recevra la réponse préparée depuis le
                formulaire de l’aperçu. Aucune réponse n’est stockée ni
                centralisée.
              </p>
              <p className="text-xs text-muted-foreground">
                Testez le formulaire dans l’aperçu. L’e-mail s’ouvrira dans la
                messagerie de l’invité.
              </p>
            </div>
          )}
        </div>

        <div className="order-1 min-w-0 print:hidden">
          <article
            aria-label="Aperçu du mini-site RSVP"
            tabIndex={0}
            className={`overflow-hidden collection-${draft.collectionStyle}`}
            style={
              {
                backgroundColor: theme.background,
                color: theme.foreground,
                "--wedding-page": theme.background,
                "--wedding-accent": theme.accent,
              } as CSSProperties
            }
          >
            {draft.collectionStyle === "minimaliste" && (
              <nav
                className="wedding-minimal-nav"
                aria-label="Navigation du mariage"
              >
                <strong>NOTRE MARIAGE</strong>
                <div>
                  <a href="#wedding-programme">Programme</a>
                  {(editInPlace || draft.practicalInfo) && (
                    <a href="#wedding-practical">Infos pratiques</a>
                  )}
                  <a href="#rsvp-preview">RSVP</a>
                </div>
              </nav>
            )}
            <div className="wedding-tabletop">
              <div className="wedding-tablet" aria-label="Aperçu sur tablette">
                <span className="wedding-tablet__camera" aria-hidden="true" />
                <div
                  className="wedding-tablet__screen"
                  style={{
                    backgroundColor: theme.surface,
                    color: theme.foreground,
                  }}
                >
                  <span
                    className="wedding-tablet__corner wedding-tablet__corner--tl"
                    aria-hidden="true"
                  >
                    ❧
                  </span>
                  <span
                    className="wedding-tablet__corner wedding-tablet__corner--tr"
                    aria-hidden="true"
                  >
                    ❧
                  </span>
                  <span
                    className="wedding-tablet__corner wedding-tablet__corner--bl"
                    aria-hidden="true"
                  >
                    ❧
                  </span>
                  <span
                    className="wedding-tablet__corner wedding-tablet__corner--br"
                    aria-hidden="true"
                  >
                    ❧
                  </span>
                  <div className="wedding-tablet__monogram">
                    {editInPlace && onUpdatePlan ? (
                      <input
                        aria-label="Modifier les prénoms dans l’aperçu"
                        value={plan.coupleNames}
                        maxLength={120}
                        onChange={(event) =>
                          onUpdatePlan({ coupleNames: event.target.value })
                        }
                      />
                    ) : (
                      invitationNames
                    )}
                  </div>
                  <div className="wedding-tablet__content">
                    <p className="wedding-tablet__eyebrow">Vous êtes invités</p>
                    <h2 className="wedding-tablet__title">
                      {editInPlace ? (
                        <textarea
                          aria-label="Modifier la phrase d’accueil dans l’aperçu"
                          rows={3}
                          maxLength={180}
                          value={draft.introduction}
                          onChange={(event) =>
                            updateDraft({ introduction: event.target.value })
                          }
                        />
                      ) : (
                        draft.introduction || "Une journée à partager."
                      )}
                    </h2>
                    <div
                      className="wedding-tablet__ornament"
                      aria-hidden="true"
                    >
                      ────── ❧ ──────
                    </div>
                    <div className="wedding-tablet__message">
                      {editInPlace ? (
                        <textarea
                          aria-label="Modifier le mot aux invités dans l’aperçu"
                          rows={4}
                          maxLength={1200}
                          value={draft.story}
                          onChange={(event) =>
                            updateDraft({ story: event.target.value })
                          }
                        />
                      ) : (
                        draft.story
                      )}
                    </div>
                    <p className="wedding-tablet__date">
                      {invitationDate} · {plan.ceremonyTime} · {invitationVenue}
                    </p>
                  </div>
                  <a className="wedding-tablet__rsvp" href="#rsvp-preview">
                    RSVP <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
            <div className="wedding-preview-body mx-auto max-w-[1400px] px-6 py-12 md:px-12 md:py-20">
              <div className="wedding-feature-image">
                <img src={heroMedia.url} alt={heroMedia.alt} loading="lazy" />
                {editInPlace && (
                  <button
                    type="button"
                    onClick={() => {
                      setPanel("media");
                      openPanel("settings");
                    }}
                  >
                    Changer la couverture
                  </button>
                )}
              </div>
              <div className="wedding-preview-facts mt-10 grid gap-3 sm:grid-cols-3">
                <PreviewFact
                  label="La date"
                  value={invitationDate}
                  theme={theme}
                  edit={editInPlace && Boolean(onUpdatePlan)}
                  inputType="date"
                  rawValue={plan.date}
                  onChange={(value) => onUpdatePlan?.({ date: value })}
                />
                <PreviewFact
                  label="Le lieu"
                  value={invitationVenue}
                  theme={theme}
                  edit={editInPlace && Boolean(onUpdatePlan)}
                  rawValue={plan.venue}
                  onChange={(value) => onUpdatePlan?.({ venue: value })}
                />
                <PreviewFact
                  label="La cérémonie"
                  value={plan.ceremonyTime || "À confirmer"}
                  theme={theme}
                  edit={editInPlace && Boolean(onUpdatePlan)}
                  inputType="time"
                  rawValue={plan.ceremonyTime}
                  onChange={(value) => onUpdatePlan?.({ ceremonyTime: value })}
                />
              </div>
              <section
                id="wedding-programme"
                className="wedding-preview-section mt-10 border-t border-current/15 pt-7"
              >
                <p
                  className="text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: theme.muted }}
                >
                  Quelques repères
                </p>
                <h4 className="mt-2 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
                  Le fil de la journée
                </h4>
                <ol className="wedding-preview-schedule mt-4 divide-y divide-current/10">
                  {(editInPlace ? timeline : guestMoments).map(
                    ({ moment, startMinute }) => (
                      <li
                        key={moment.id}
                        className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-3"
                      >
                        <time
                          className="pt-0.5 font-mono text-xs tabular-nums"
                          style={{ color: theme.muted }}
                        >
                          {formatWeddingTime(startMinute)}
                        </time>
                        <div>
                          {editInPlace && onUpdateMoment ? (
                            <div className="space-y-2">
                              <label className="flex items-center gap-2 text-[10px]">
                                <input
                                  type="checkbox"
                                  checked={isWeddingMomentPublic(moment)}
                                  onChange={(event) =>
                                    onUpdateMoment(moment.id, {
                                      visibleToGuests: event.target.checked,
                                    })
                                  }
                                />{" "}
                                Visible par les invités{" "}
                                <span className="sr-only">
                                  — {moment.title}
                                </span>
                              </label>
                              <input
                                aria-label={`Modifier le titre : ${moment.title}`}
                                value={moment.title}
                                maxLength={100}
                                onChange={(event) =>
                                  onUpdateMoment(moment.id, {
                                    title: event.target.value,
                                  })
                                }
                                className="w-full border-b border-dashed border-current bg-transparent text-sm font-medium outline-none"
                              />
                              <textarea
                                aria-label={`Modifier la description : ${moment.title}`}
                                value={moment.description}
                                maxLength={500}
                                rows={3}
                                onChange={(event) =>
                                  onUpdateMoment(moment.id, {
                                    description: event.target.value,
                                  })
                                }
                                className="w-full resize-y border-b border-dashed border-current bg-transparent text-xs outline-none"
                              />
                              <details className="rounded bg-black/5 p-2">
                                <summary className="cursor-pointer text-xs font-medium">
                                  + Organisation privée
                                </summary>
                                <label className="mt-2 block text-xs">
                                  Notes privées — {moment.title}
                                  <textarea
                                    rows={3}
                                    maxLength={4000}
                                    value={moment.privateNotes ?? ""}
                                    onChange={(event) =>
                                      onUpdateMoment(moment.id, {
                                        privateNotes: event.target.value,
                                      })
                                    }
                                    className="mt-1 w-full resize-y border border-current/30 bg-transparent p-2 text-xs"
                                  />
                                </label>
                              </details>
                            </div>
                          ) : (
                            <p className="text-sm font-medium">
                              {moment.title}
                            </p>
                          )}
                          {!editInPlace && moment.description && (
                            <p
                              className="mt-1 text-xs leading-relaxed"
                              style={{ color: theme.muted }}
                            >
                              {moment.description}
                            </p>
                          )}
                        </div>
                      </li>
                    ),
                  )}
                </ol>
              </section>
              {[
                {
                  key: "practicalInfo" as const,
                  privateKey: "privateVenueNotes" as const,
                  title: "Infos pratiques",
                },
                {
                  key: "menu" as const,
                  privateKey: "privateMenuNotes" as const,
                  title: "Le menu",
                },
              ].map(
                ({ key, privateKey, title }) =>
                  (editInPlace || draft[key]) && (
                    <section
                      key={key}
                      id={
                        key === "practicalInfo"
                          ? "wedding-practical"
                          : undefined
                      }
                      className="wedding-preview-section wedding-preview-info mt-10 border-t border-current/15 pt-7"
                    >
                      <h4 className="font-serif text-3xl font-normal tracking-tight">
                        {title}
                      </h4>
                      {editInPlace ? (
                        <>
                          <label className="mt-3 block text-xs">
                            Texte visible par les invités
                            <textarea
                              rows={4}
                              maxLength={2000}
                              value={draft[key]}
                              onChange={(event) =>
                                updateDraft({ [key]: event.target.value })
                              }
                              className="mt-1 w-full resize-y border border-current/30 bg-transparent p-2 text-sm"
                            />
                          </label>
                          <details className="mt-3 rounded bg-black/5 p-3">
                            <summary className="cursor-pointer text-xs font-medium">
                              + Organisation privée
                            </summary>
                            <label className="mt-2 block text-xs">
                              Notes privées — {title}
                              <textarea
                                rows={4}
                                maxLength={4000}
                                value={draft[privateKey]}
                                onChange={(event) =>
                                  updateDraft({
                                    [privateKey]: event.target.value,
                                  })
                                }
                                className="mt-1 w-full resize-y border border-current/30 bg-transparent p-2 text-xs"
                              />
                            </label>
                          </details>
                        </>
                      ) : (
                        <p
                          className="mt-3 whitespace-pre-line text-sm leading-relaxed"
                          style={{ color: theme.muted }}
                        >
                          {draft[key]}
                        </p>
                      )}
                    </section>
                  ),
              )}
              {galleryMedia.length > 0 && (
                <section className="wedding-preview-section wedding-preview-gallery mt-10 border-t border-current/15 pt-7">
                  <p
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: theme.muted }}
                  >
                    Images & films
                  </p>
                  <h4 className="mt-2 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
                    Un avant-goût
                  </h4>
                  <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                    {galleryMedia.map((asset) => (
                      <figure
                        key={asset.id}
                        className="m-0 overflow-hidden rounded-md"
                        style={{ backgroundColor: theme.surface }}
                      >
                        {asset.kind === "video" ? (
                          <video
                            controls
                            playsInline
                            preload="none"
                            poster={asset.poster}
                            aria-label={asset.title}
                            className="aspect-[4/3] w-full bg-neutral-900 object-cover"
                          >
                            <source
                              src={asset.url}
                              type={weddingVideoMimeType(asset.url)}
                            />
                            Votre navigateur ne peut pas lire cette vidéo.
                          </video>
                        ) : (
                          <img
                            src={asset.url}
                            alt={asset.alt}
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover"
                          />
                        )}
                        <figcaption
                          className="px-2.5 py-2 text-[11px]"
                          style={{ color: theme.muted }}
                        >
                          {asset.title}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}
              <section
                id="rsvp-preview"
                className="wedding-preview-section wedding-preview-rsvp mt-10 border-t border-current/15 pt-7"
              >
                <p
                  className="text-[10px] uppercase tracking-[0.18em]"
                  style={{ color: theme.muted }}
                >
                  Votre réponse
                </p>
                <h4 className="mt-2 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
                  Serez-vous des nôtres&nbsp;?
                </h4>
                <p className="mt-2 text-xs" style={{ color: theme.muted }}>
                  {draft.rsvpDeadline
                    ? `Réponse souhaitée avant le ${formatInvitationDate(draft.rsvpDeadline)}.`
                    : "Merci de nous répondre dès que possible."}
                </p>
                <form onSubmit={submitPreviewRsvp} className="mt-5 space-y-4">
                  <label className="block text-xs font-medium">
                    Votre nom
                    <input
                      name="guest-name"
                      type="text"
                      maxLength={100}
                      required
                      autoComplete="name"
                      className="mt-1.5 w-full rounded-md border px-3 py-2.5 text-sm"
                      style={{
                        borderColor: `${theme.foreground}33`,
                        backgroundColor: theme.surface,
                        color: theme.foreground,
                      }}
                    />
                  </label>
                  <fieldset className="space-y-2">
                    <legend className="text-xs font-medium">
                      Votre réponse
                    </legend>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        name="attendance"
                        type="radio"
                        value="oui"
                        defaultChecked
                        required
                      />{" "}
                      Oui, avec joie
                    </label>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        name="attendance"
                        type="radio"
                        value="non"
                        required
                      />{" "}
                      Je ne pourrai pas être présent·e
                    </label>
                  </fieldset>
                  <label className="block text-xs font-medium">
                    Nombre de personnes
                    <select
                      name="guests"
                      className="mt-1.5 w-full rounded-md border px-3 py-2.5 text-sm"
                      style={{
                        borderColor: `${theme.foreground}33`,
                        backgroundColor: theme.surface,
                        color: theme.foreground,
                      }}
                    >
                      {[1, 2, 3, 4].map((count) => (
                        <option key={count} value={count}>
                          {count} {count === 1 ? "personne" : "personnes"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-medium">
                    Allergies, régime ou petit mot
                    <textarea
                      name="note"
                      rows={3}
                      maxLength={500}
                      className="mt-1.5 w-full resize-y rounded-md border px-3 py-2.5 text-sm"
                      style={{
                        borderColor: `${theme.foreground}33`,
                        backgroundColor: theme.surface,
                        color: theme.foreground,
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={!emailReady}
                    className="inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: theme.accent }}
                  >
                    Préparer ma réponse par e-mail
                  </button>
                </form>
                <p role="status" aria-live="polite" className="mt-3 text-xs">
                  {rsvpStatus}
                  {rsvpHref && (
                    <a
                      href={rsvpHref}
                      className="mt-2 block font-medium underline underline-offset-4"
                    >
                      Ouvrir votre messagerie
                    </a>
                  )}
                </p>
                <p className="mt-3 text-[10px]" style={{ color: theme.muted }}>
                  Aucune réponse n’est stockée ou centralisée.
                </p>
              </section>
            </div>
          </article>
        </div>
        {timelineEditor && (
          <aside
            id="wedding-timeline-panel"
            aria-label="Éditeur de la timeline"
            className={`${showTimeline ? "block" : "hidden"} order-3 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5 print:block print:border-0 print:p-0`}
          >
            <button
              type="button"
              onClick={() => setShowTimeline(false)}
              className={`${smallButtonClassName} mb-4 print:hidden`}
            >
              Fermer la timeline
            </button>
            {timelineEditor}
          </aside>
        )}
      </div>
    </section>
  );
}

function PreviewFact({
  label,
  value,
  theme,
  edit,
  inputType = "text",
  rawValue,
  onChange,
}: {
  label: string;
  value: string;
  theme: (typeof WEDDING_MICROSITE_THEMES)[keyof typeof WEDDING_MICROSITE_THEMES];
  edit?: boolean;
  inputType?: "text" | "date" | "time";
  rawValue?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <div
      className="rounded-xl p-6 md:min-h-32"
      style={{ backgroundColor: theme.surface }}
    >
      <span
        className="block text-[9px] uppercase tracking-[0.12em]"
        style={{ color: theme.muted }}
      >
        {label}
      </span>
      {edit ? (
        <input
          aria-label={`Modifier ${label.toLocaleLowerCase("fr-FR")} dans l’aperçu`}
          type={inputType}
          value={rawValue ?? ""}
          maxLength={inputType === "text" ? 160 : undefined}
          onChange={(event) => onChange?.(event.target.value)}
          className="mt-1 w-full min-w-0 border-b border-dashed border-current bg-transparent text-xs font-medium outline-none"
        />
      ) : (
        <strong className="mt-3 block text-xl font-semibold tracking-tight md:text-2xl">
          {value}
        </strong>
      )}
    </div>
  );
}
