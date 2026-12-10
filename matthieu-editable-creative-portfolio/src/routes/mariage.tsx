import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Clock3,
  Download,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { WeddingMicrositeEditor } from "@/components/wedding/WeddingMicrositeEditor";
import {
  calculateWeddingTimeline,
  CEREMONY_STYLE_LABELS,
  createDefaultWeddingPlan,
  formatWeddingTime,
  parseWeddingPlan,
  SECTION_LABELS,
  WEDDING_SECTIONS,
  WEDDING_STORAGE_KEY,
  type WeddingMoment,
  type WeddingPlan,
  type WeddingTimelineSection,
} from "@/lib/wedding-timeline";

export const Route = createFileRoute("/mariage")({
  head: () => ({
    meta: [
      { title: "Espace mariage — Matthieu Laurent Lecointre" },
      {
        name: "description",
        content:
          "Préparez le jour J, créez un mini-site d’invitation avec RSVP et choisissez vos images et vidéos de mariage.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WeddingSpace,
});

const fieldClassName =
  "mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-hidden transition-colors placeholder:text-muted-foreground focus:border-foreground focus:ring-2 focus:ring-ring/30";
const iconButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

function WeddingSpace() {
  const [plan, setPlan] = useState<WeddingPlan>(createDefaultWeddingPlan);
  const [ready, setReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [storageError, setStorageError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let storageAvailable = true;
    try {
      const saved = window.localStorage.getItem(WEDDING_STORAGE_KEY);
      if (saved) setPlan(parseWeddingPlan(saved));
    } catch {
      storageAvailable = false;
      setStorageError(
        "La configuration enregistrée n’a pas pu être lue. Vous pouvez importer une copie ou repartir du modèle.",
      );
    } finally {
      setCanPersist(storageAvailable);
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready || !canPersist) return;
    try {
      window.localStorage.setItem(WEDDING_STORAGE_KEY, JSON.stringify(plan));
      setStorageError("");
    } catch {
      setStorageError(
        "La sauvegarde locale a échoué. Téléchargez une copie JSON avant de quitter cette page.",
      );
    }
  }, [canPersist, plan, ready]);

  const timeline = useMemo(() => calculateWeddingTimeline(plan), [plan]);
  const inactiveMoments = plan.moments.filter(
    (moment) => !moment.enabled && !moment.anchor,
  );
  const scheduleSummary = useMemo(() => {
    const parts = [
      plan.coupleNames.trim() || "Votre mariage",
      plan.date ? formatWeddingDate(plan.date) : "date à définir",
      `${CEREMONY_STYLE_LABELS[plan.ceremonyStyle].toLowerCase()} à ${plan.ceremonyTime}`,
      plan.venue.trim(),
    ];
    return parts.filter(Boolean).join(" · ");
  }, [
    plan.ceremonyStyle,
    plan.ceremonyTime,
    plan.coupleNames,
    plan.date,
    plan.venue,
  ]);

  const updatePlan = (patch: Partial<WeddingPlan>) => {
    setPlan((current) => ({ ...current, ...patch }));
  };

  const updateMoment = (id: string, patch: Partial<WeddingMoment>) => {
    setPlan((current) => ({
      ...current,
      moments: current.moments.map((moment) =>
        moment.id === id ? { ...moment, ...patch } : moment,
      ),
    }));
  };

  const moveMoment = (index: number, direction: -1 | 1) => {
    setPlan((current) => {
      const destination = index + direction;
      if (destination < 0 || destination >= current.moments.length)
        return current;
      const moments = [...current.moments];
      const [moment] = moments.splice(index, 1);
      moments.splice(destination, 0, moment!);
      return { ...current, moments };
    });
  };

  const removeMoment = (moment: WeddingMoment) => {
    if (moment.anchor) return;
    setPlan((current) => ({
      ...current,
      moments: moment.id.startsWith("custom-")
        ? current.moments.filter((item) => item.id !== moment.id)
        : current.moments.map((item) =>
            item.id === moment.id ? { ...item, enabled: false } : item,
          ),
    }));
  };

  const addMoment = () => {
    const randomId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const moment: WeddingMoment = {
      id: `custom-${randomId}`,
      title: "Nouveau moment",
      description: "Ajoutez les informations utiles à ce temps fort.",
      section: "soirée",
      durationMinutes: 15,
      enabled: true,
      optional: false,
    };

    setPlan((current) => {
      const moments = [...current.moments];
      const departureIndex = moments.findIndex(
        (item) => item.id === "guest-departure",
      );
      moments.splice(
        departureIndex < 0 ? moments.length : departureIndex,
        0,
        moment,
      );
      return { ...current, moments };
    });
  };

  const exportPlan = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `jour-j-${plan.date || "configuration"}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const importPlan = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      setPlan(parseWeddingPlan(await file.text()));
      setCanPersist(true);
      setStorageError("");
    } catch {
      setStorageError(
        "Ce fichier ne contient pas une configuration de mariage valide.",
      );
    } finally {
      event.currentTarget.value = "";
    }
  };

  const resetPlan = () => {
    if (
      !window.confirm(
        "Réinitialiser la configuration et revenir à la timeline proposée ?",
      )
    ) {
      return;
    }
    setPlan(createDefaultWeddingPlan());
    setStorageError("");
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Aller au contenu principal
      </a>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 text-sm md:px-12 print:hidden">
        <Link to="/" className="inline-flex items-center gap-2 font-medium">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          M. L. Lecointre°
        </Link>
        <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Espace mariage
        </span>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-5 pb-20 md:px-12"
      >
        <section className="grid gap-8 border-b border-border pb-12 pt-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end md:pb-16 md:pt-16">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Un repère, pas un protocole
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[0.94] tracking-[-0.045em] sm:text-6xl md:text-8xl">
              Le jour J,
              <br />
              <span className="text-muted-foreground">à votre rythme.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Une trame claire des préparatifs aux derniers au revoir. Ajustez
              les horaires, les durées et les moments pour imaginer une journée
              qui vous ressemble.
            </p>
            <nav
              aria-label="Outils de l’espace mariage"
              className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs print:hidden"
            >
              <a
                href="#wedding-day"
                className="underline underline-offset-4 transition-colors hover:text-muted-foreground"
              >
                Préparer le jour J
              </a>
              <a
                href="#mini-site-rsvp"
                className="underline underline-offset-4 transition-colors hover:text-muted-foreground"
              >
                Créer le mini-site RSVP
              </a>
            </nav>
          </div>

          <div className="flex flex-wrap gap-2 sm:max-w-64 sm:justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className={iconButtonClassName}
            >
              <Printer aria-hidden="true" className="h-3.5 w-3.5" />
              Imprimer / PDF
            </button>
            <button
              type="button"
              onClick={exportPlan}
              className={iconButtonClassName}
            >
              <Download aria-hidden="true" className="h-3.5 w-3.5" />
              Exporter
            </button>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className={iconButtonClassName}
            >
              <Upload aria-hidden="true" className="h-3.5 w-3.5" />
              Importer
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              aria-label="Importer une configuration de mariage au format JSON"
              className="sr-only"
              onChange={(event) => void importPlan(event)}
            />
            <button
              type="button"
              onClick={resetPlan}
              className={iconButtonClassName}
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              Réinitialiser
            </button>
          </div>
        </section>

        <section
          id="wedding-day"
          aria-labelledby="wedding-details-heading"
          className="py-9 md:py-12"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                01 — Le cadre
              </p>
              <h2
                id="wedding-details-heading"
                className="mt-2 text-2xl font-medium tracking-tight md:text-3xl"
              >
                Quelques repères
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Ces informations alimentent aussi votre invitation et votre RSVP.
            </p>
          </div>

          <div className="grid gap-x-5 gap-y-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-5">
            <label className="text-xs font-medium text-muted-foreground lg:col-span-2">
              Les prénoms
              <input
                type="text"
                autoComplete="off"
                maxLength={120}
                value={plan.coupleNames}
                onChange={(event) =>
                  updatePlan({ coupleNames: event.target.value })
                }
                placeholder="Camille & Alex"
                className={fieldClassName}
              />
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              Date du mariage
              <input
                type="date"
                value={plan.date}
                onChange={(event) => updatePlan({ date: event.target.value })}
                className={fieldClassName}
              />
            </label>
            <label className="text-xs font-medium text-muted-foreground lg:col-span-2">
              Lieu / ville
              <span className="relative block">
                <MapPin
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  autoComplete="off"
                  maxLength={160}
                  value={plan.venue}
                  onChange={(event) =>
                    updatePlan({ venue: event.target.value })
                  }
                  placeholder="Lieu de réception"
                  className={`${fieldClassName} pl-9`}
                />
              </span>
            </label>
            <label className="text-xs font-medium text-muted-foreground sm:col-span-2 lg:col-span-3">
              Type de cérémonie
              <select
                value={plan.ceremonyStyle}
                onChange={(event) =>
                  updatePlan({
                    ceremonyStyle: event.target
                      .value as WeddingPlan["ceremonyStyle"],
                  })
                }
                className={fieldClassName}
              >
                {Object.entries(CEREMONY_STYLE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-muted-foreground sm:col-span-2 lg:col-span-2">
              Heure de début de la cérémonie
              <span className="relative block">
                <Clock3
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="time"
                  value={plan.ceremonyTime}
                  onChange={(event) =>
                    updatePlan({ ceremonyTime: event.target.value })
                  }
                  className={`${fieldClassName} pl-9 tabular-nums`}
                />
              </span>
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-foreground">{scheduleSummary}</p>
            <p
              role={storageError ? "alert" : "status"}
              aria-live="polite"
              className={
                storageError ? "text-destructive" : "text-muted-foreground"
              }
            >
              {storageError ||
                (ready
                  ? "Enregistrement automatique sur cet appareil uniquement."
                  : "Chargement de la configuration…")}
            </p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Votre configuration reste dans ce navigateur ; elle n’est ni publiée
            dans le portfolio ni envoyée à un service externe. Exportez une
            copie pour la partager ou la conserver ailleurs.
          </p>
        </section>

        <section
          aria-labelledby="timeline-heading"
          className="border-t border-border pt-9 md:pt-12"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                02 — Le déroulé
              </p>
              <h2
                id="timeline-heading"
                className="mt-2 text-3xl font-medium tracking-tight md:text-4xl"
              >
                Du premier café au dernier slow.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                La cérémonie est le point fixe : les préparatifs se calent en
                amont, puis chaque moment s’enchaîne selon sa durée.
              </p>
            </div>
            <button
              type="button"
              onClick={addMoment}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Ajouter un moment
            </button>
          </div>

          {timeline.length === 0 ? (
            <p
              role="status"
              className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground"
            >
              Ajoutez un moment pour commencer à construire votre journée.
            </p>
          ) : (
            <ol aria-label="Timeline du jour du mariage" className="space-y-0">
              {timeline.map((entry, index) => {
                const { moment } = entry;
                const momentIndex = plan.moments.findIndex(
                  (item) => item.id === moment.id,
                );
                const isCustom = moment.id.startsWith("custom-");
                const sectionChanged =
                  index === 0 ||
                  timeline[index - 1]?.moment.section !== moment.section;

                return (
                  <li
                    key={moment.id}
                    data-moment-id={moment.id}
                    className="grid grid-cols-[4.4rem_minmax(0,1fr)] gap-3 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-5"
                  >
                    <div className="pt-8 text-right font-mono text-xs tabular-nums text-muted-foreground sm:pt-9 sm:text-sm">
                      <span>{formatWeddingTime(entry.startMinute)}</span>
                      <span className="mt-1 block text-[10px] sm:text-xs">
                        {formatWeddingTime(entry.endMinute)}
                      </span>
                    </div>
                    <div className="relative border-l border-border pl-5 sm:pl-7">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[5px] top-9 h-[9px] w-[9px] rounded-full border border-background ${
                          moment.anchor
                            ? "bg-foreground"
                            : "bg-muted-foreground/60"
                        }`}
                      />
                      {sectionChanged && (
                        <p className="pt-7 text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:pt-8">
                          {SECTION_LABELS[moment.section]}
                        </p>
                      )}
                      <article className="my-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 print:break-inside-avoid print:shadow-none">
                        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
                          <div className="min-w-0 space-y-3">
                            <label className="block">
                              <span className="sr-only">Titre du moment</span>
                              <input
                                type="text"
                                maxLength={120}
                                value={moment.title}
                                onChange={(event) =>
                                  updateMoment(moment.id, {
                                    title: event.target.value,
                                  })
                                }
                                className="w-full border-b border-transparent bg-transparent pb-1 text-lg font-medium tracking-tight outline-hidden transition-colors hover:border-border focus:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30 sm:text-xl"
                              />
                            </label>
                            <label className="block">
                              <span className="sr-only">
                                Informations sur le moment
                              </span>
                              <textarea
                                value={moment.description}
                                maxLength={500}
                                rows={2}
                                onChange={(event) =>
                                  updateMoment(moment.id, {
                                    description: event.target.value,
                                  })
                                }
                                className="w-full resize-y border-b border-transparent bg-transparent text-sm leading-relaxed text-muted-foreground outline-hidden transition-colors hover:border-border focus:border-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
                              />
                            </label>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 md:justify-end">
                            {moment.anchor && (
                              <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                                Point fixe
                              </span>
                            )}
                            <label className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs text-muted-foreground">
                              <span className="sr-only">
                                Durée en minutes — {moment.title}
                              </span>
                              <input
                                type="number"
                                min={5}
                                max={480}
                                step={5}
                                value={moment.durationMinutes}
                                onChange={(event) =>
                                  updateMoment(moment.id, {
                                    durationMinutes: normalizeDurationInput(
                                      event.target.value,
                                      moment.durationMinutes,
                                    ),
                                  })
                                }
                                className="w-14 bg-transparent text-right font-mono text-sm tabular-nums text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring/30"
                              />
                              min
                            </label>
                            <label
                              className="sr-only"
                              htmlFor={`section-${moment.id}`}
                            >
                              Étape du jour pour {moment.title}
                            </label>
                            <select
                              id={`section-${moment.id}`}
                              value={moment.section}
                              onChange={(event) =>
                                updateMoment(moment.id, {
                                  section: event.target
                                    .value as WeddingTimelineSection,
                                })
                              }
                              className="max-w-full rounded-full border border-border bg-background px-3 py-2 text-xs text-muted-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring/30"
                            >
                              {WEDDING_SECTIONS.map((section) => (
                                <option key={section} value={section}>
                                  {SECTION_LABELS[section]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 print:hidden">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveMoment(momentIndex, -1)}
                              disabled={momentIndex <= 0}
                              aria-label={`Déplacer ${moment.title} avant`}
                              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                            >
                              <ArrowUp aria-hidden="true" className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveMoment(momentIndex, 1)}
                              disabled={momentIndex === plan.moments.length - 1}
                              aria-label={`Déplacer ${moment.title} après`}
                              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30"
                            >
                              <ArrowDown
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                            </button>
                          </div>
                          {!moment.anchor && (
                            <button
                              type="button"
                              onClick={() => removeMoment(moment)}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                              {isCustom ? "Supprimer" : "Retirer du programme"}
                            </button>
                          )}
                        </div>
                      </article>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {inactiveMoments.length > 0 && (
            <section
              aria-labelledby="optional-moments-heading"
              className="mt-8 rounded-xl border border-dashed border-border p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    À la carte
                  </p>
                  <h3
                    id="optional-moments-heading"
                    className="mt-1 text-lg font-medium tracking-tight"
                  >
                    Moments facultatifs ou retirés
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Ajoutez-les si cela vous ressemble.
                </p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {inactiveMoments.map((moment) => (
                  <li
                    key={moment.id}
                    className="flex flex-col justify-between gap-3 rounded-lg bg-muted/50 p-4 sm:flex-row sm:items-start"
                  >
                    <div>
                      <h4 className="text-sm font-medium">{moment.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {moment.description}
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                        {moment.durationMinutes} min ·{" "}
                        {SECTION_LABELS[moment.section]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateMoment(moment.id, { enabled: true })}
                      aria-label={`Ajouter au programme : ${moment.title}`}
                      className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                      Ajouter
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <WeddingMicrositeEditor
          plan={plan}
          timeline={timeline}
          onImportPlan={setPlan}
        />

        <footer className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between print:hidden">
          <p>Une journée bien pensée laisse aussi de la place à l’imprévu.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            <ArrowLeft aria-hidden="true" className="h-3 w-3" />
            Retour au portfolio
          </Link>
        </footer>
      </main>
    </div>
  );
}

function normalizeDurationInput(value: string, fallback: number): number {
  if (!value.trim()) return fallback;
  const duration = Number(value);
  if (!Number.isFinite(duration)) return fallback;
  return Math.round(Math.max(5, Math.min(480, duration)));
}

function formatWeddingDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "date à définir";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
