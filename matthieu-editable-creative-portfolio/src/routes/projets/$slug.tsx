import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Film,
  Plus,
  Trash2,
} from "lucide-react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { EditorToolbar } from "@/components/EditorToolbar";
import { ImageField } from "@/components/ImageField";
import { WebsiteFrame } from "@/components/WebsiteFrame";
import { useEditor } from "@/components/editor/editor-context-store";
import { DEFAULT, getPublishedContent } from "@/lib/portfolio";
import { projectSeo } from "@/lib/seo";
import { isUsableImage } from "@/lib/images";
import { resolveProjectVideo } from "@/lib/project-media";
import { safeFrameUrl } from "@/lib/website-frame";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projets/$slug")({
  loader: async ({ params }) => {
    const { title, description, url, image, imageAlt } = projectSeo(
      params.slug,
      await getPublishedContent(),
    );
    return { title, description, url, image, imageAlt };
  },
  head: ({ params, loaderData }) => {
    const seo = loaderData ?? projectSeo(params.slug, DEFAULT);
    const title = `${seo.title} — Matthieu Laurent Lecointre`;
    return {
      meta: [
        { title },
        { name: "author", content: "Matthieu Laurent Lecointre" },
        { name: "description", content: seo.description },
        { property: "og:site_name", content: "Matthieu Laurent Lecointre" },
        { property: "og:title", content: title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: seo.url },
        ...(seo.image
          ? [
              { property: "og:image", content: seo.image },
              { property: "og:image:alt", content: seo.imageAlt },
              { name: "twitter:image", content: seo.image },
              { name: "twitter:image:alt", content: seo.imageAlt },
            ]
          : []),
        {
          name: "twitter:card",
          content: seo.image ? "summary_large_image" : "summary",
        },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: seo.description },
      ],
      links: [{ rel: "canonical", href: seo.url }],
    };
  },
  component: Project,
});

function Project() {
  const { slug } = Route.useParams();
  const {
    content: data,
    edit,
    setWork,
    addFrame,
    setFrame,
    removeFrame,
    addVideo,
    setVideo,
    removeVideo,
  } = useEditor();

  const slugIndex = data.works.findIndex((work) => work.slug === slug);
  const legacyIndex = /^\d+$/.test(slug) ? Number(slug) : -1;
  const i = slugIndex >= 0 ? slugIndex : legacyIndex;
  const w = data.works[i];
  if (!w)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background font-sans">
        <p>Projet introuvable.</p>
        <Link to="/" className="underline">
          Retour
        </Link>
      </div>
    );

  const setW = (patch: Partial<typeof w>) => setWork(i, patch);
  const moveGallery = (galleryIndex: number, direction: -1 | 1) => {
    const target = galleryIndex + direction;
    if (target < 0 || target >= w.gallery.length) return;
    const gallery = [...w.gallery];
    const galleryAlt = [...w.galleryAlt];
    [gallery[galleryIndex], gallery[target]] = [
      gallery[target]!,
      gallery[galleryIndex]!,
    ];
    [galleryAlt[galleryIndex], galleryAlt[target]] = [
      galleryAlt[target]!,
      galleryAlt[galleryIndex]!,
    ];
    setW({ gallery, galleryAlt });
  };
  const visibleFrames = w.frames
    .map((frame, frameIndex) => ({ frame, frameIndex }))
    .filter(({ frame }) => edit || Boolean(safeFrameUrl(frame.url)));
  const visibleVideos = w.videos
    .map((video, videoIndex) => ({ video, videoIndex }))
    .filter(({ video }) => edit || Boolean(video.url.trim()));
  const email = data.email.trim();
  const contactHref = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? `mailto:${email}`
    : null;
  const prev = (i - 1 + data.works.length) % data.works.length;
  const next = (i + 1) % data.works.length;

  return (
    <div
      className={cn(
        "min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16",
        edit && "pb-40 pt-5",
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Aller au contenu principal
      </a>
      <header
        id="top"
        className="flex items-center justify-between py-5 text-sm"
      >
        <Link to="/" className="inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="h-4 w-4" /> {data.brand}
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
          >
            <Eye className="h-3 w-3" /> Voir le site
          </Link>
          <EditBar />
        </div>
      </header>

      <main id="main-content">
        <section className="grid gap-8 pt-16 md:grid-cols-2 md:pt-24">
          <h1 className="text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-8xl">
            <Editable
              edit={edit}
              value={w.title}
              onChange={(v) => setW({ title: v })}
              label={edit ? "Titre du projet" : undefined}
            />
          </h1>
          <div className="space-y-6">
            <div className="flex gap-8 text-sm text-muted-foreground">
              <div className="w-32">
                <Editable
                  edit={edit}
                  value={w.category}
                  onChange={(v) => setW({ category: v })}
                  label={edit ? "Catégorie" : undefined}
                />
              </div>
              <div className="w-20">
                <Editable
                  edit={edit}
                  value={w.year}
                  onChange={(v) => setW({ year: v })}
                  label={edit ? "Année" : undefined}
                />
              </div>
            </div>
            {(edit || w.client || w.projectRole) && (
              <div className="grid grid-cols-2 gap-4 text-sm">
                {edit ? (
                  <Editable
                    edit
                    value={w.client}
                    onChange={(v) => setW({ client: v })}
                    label="Client / marque"
                    placeholder="Nom du client"
                  />
                ) : w.client ? (
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                      Client
                    </p>
                    <p>{w.client}</p>
                  </div>
                ) : null}
                {edit ? (
                  <Editable
                    edit
                    value={w.projectRole}
                    onChange={(v) => setW({ projectRole: v })}
                    label="Mon rôle"
                    placeholder="Direction artistique…"
                  />
                ) : w.projectRole ? (
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                      Rôle
                    </p>
                    <p>{w.projectRole}</p>
                  </div>
                ) : null}
              </div>
            )}
            <div className="whitespace-pre-line text-xl leading-snug">
              <Editable
                edit={edit}
                value={w.description}
                onChange={(v) => setW({ description: v })}
                multiline
                label={edit ? "Description" : undefined}
                placeholder="Description du projet"
              />
            </div>
          </div>
        </section>

        {(edit || w.challenge || w.approach || w.result) && (
          <div className="mt-16 grid gap-8 border-t pt-8 md:grid-cols-3">
            <NarrativeField
              label="Le défi"
              value={w.challenge}
              edit={edit}
              onChange={(value) => setW({ challenge: value })}
            />
            <NarrativeField
              label="La démarche"
              value={w.approach}
              edit={edit}
              onChange={(value) => setW({ approach: value })}
            />
            <NarrativeField
              label="Le résultat"
              value={w.result}
              edit={edit}
              onChange={(value) => setW({ result: value })}
            />
          </div>
        )}

        <div className="mt-16 space-y-1">
          {edit && (
            <div className="mb-3 grid gap-3 md:grid-cols-2">
              <ImageField
                value={w.image}
                onChange={(v) => setW({ image: v })}
                label="Image principale"
              />
              <Editable
                edit
                label="Texte alternatif de l’image principale"
                value={w.imageAlt}
                onChange={(value) => setW({ imageAlt: value })}
              />
            </div>
          )}
          {isUsableImage(w.image) ? (
            <img
              src={w.image}
              alt={w.imageAlt || w.title}
              className="w-full bg-muted object-cover"
            />
          ) : (
            <div className="grid aspect-[16/9] w-full place-items-center bg-muted text-sm text-muted-foreground">
              Aucune image principale
            </div>
          )}
          {w.gallery.map((g, k) => (
            <div key={`${w.slug}-gallery-${k}`}>
              {edit && (
                <div className="mb-2 grid gap-2 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="space-y-2">
                    <ImageField
                      value={g}
                      onChange={(value) =>
                        setW({
                          gallery: w.gallery.map((image, index) =>
                            index === k ? value : image,
                          ),
                        })
                      }
                      label={`Image ${k + 2}`}
                    />
                    <Editable
                      edit
                      label="Texte alternatif"
                      value={w.galleryAlt[k] ?? ""}
                      onChange={(value) =>
                        setW({
                          galleryAlt: w.galleryAlt.map((alt, index) =>
                            index === k ? value : alt,
                          ),
                        })
                      }
                      placeholder="Décrivez brièvement l’image"
                    />
                  </div>
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => moveGallery(k, -1)}
                      disabled={k === 0}
                      className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                      title="Déplacer l’image avant"
                      aria-label={`Déplacer l’image ${k + 2} avant`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGallery(k, 1)}
                      disabled={k === w.gallery.length - 1}
                      className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                      title="Déplacer l’image après"
                      aria-label={`Déplacer l’image ${k + 2} après`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setW({
                          gallery: w.gallery.filter((_, index) => index !== k),
                          galleryAlt: w.galleryAlt.filter(
                            (_, index) => index !== k,
                          ),
                        })
                      }
                      className="rounded-full p-1.5 text-destructive hover:bg-destructive/10"
                      title="Supprimer cette image"
                      aria-label={`Supprimer l’image ${k + 2}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              {isUsableImage(g) && (
                <img
                  src={g}
                  alt={w.galleryAlt[k] || `${w.title} — image ${k + 2}`}
                  loading="lazy"
                  className="w-full bg-muted object-cover"
                />
              )}
            </div>
          ))}
          {edit && (
            <button
              type="button"
              onClick={() =>
                setW({
                  gallery: [...w.gallery, ""],
                  galleryAlt: [...w.galleryAlt, ""],
                })
              }
              className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"
            >
              <Plus className="h-4 w-4" /> Ajouter une image
            </button>
          )}
        </div>

        {(edit || visibleVideos.length > 0) && (
          <section className="mt-20 space-y-8 border-t pt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Films, prototypes filmés et motion design
                </p>
                <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                  Films & vidéos
                </h2>
              </div>
              {edit && (
                <button
                  type="button"
                  onClick={() => addVideo(i)}
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"
                >
                  <Film className="h-4 w-4" /> Ajouter une vidéo
                </button>
              )}
            </div>

            <div className="space-y-8">
              {visibleVideos.map(({ video, videoIndex }) => {
                const resolved = resolveProjectVideo(video.url);
                const poster = isUsableImage(video.poster)
                  ? video.poster
                  : undefined;
                return (
                  <article key={video.id || videoIndex} className="space-y-3">
                    {edit && (
                      <div className="grid gap-3 rounded-lg border border-dashed p-3 md:grid-cols-[minmax(0,1fr)_auto]">
                        <div className="space-y-3">
                          <Editable
                            edit
                            label="Titre de la vidéo"
                            value={video.title}
                            onChange={(value) =>
                              setVideo(i, videoIndex, { title: value })
                            }
                            placeholder="Film de campagne"
                          />
                          <label className="block text-xs">
                            <span className="mb-1.5 block font-medium text-muted-foreground">
                              URL YouTube, Vimeo ou fichier MP4/WebM
                            </span>
                            <input
                              type="url"
                              value={video.url}
                              onChange={(event) =>
                                setVideo(i, videoIndex, {
                                  url: event.target.value,
                                })
                              }
                              placeholder="https://youtu.be/…"
                              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
                            />
                          </label>
                          <ImageField
                            value={video.poster}
                            onChange={(value) =>
                              setVideo(i, videoIndex, { poster: value })
                            }
                            label="Image d’affiche (facultative)"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVideo(i, videoIndex)}
                          aria-label={`Supprimer la vidéo ${video.title || videoIndex + 1}`}
                          className="inline-flex h-fit items-center gap-1 rounded-full p-2 text-xs text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" /> Supprimer
                        </button>
                      </div>
                    )}

                    {resolved?.kind === "embed" ? (
                      <div className="aspect-video overflow-hidden rounded-lg bg-muted">
                        <iframe
                          src={resolved.url}
                          title={
                            video.title.trim() || `Vidéo ${resolved.provider}`
                          }
                          loading="lazy"
                          sandbox="allow-scripts allow-same-origin allow-presentation"
                          allow="fullscreen; picture-in-picture"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                          className="h-full w-full border-0"
                        />
                      </div>
                    ) : resolved?.kind === "file" ? (
                      <video
                        controls
                        preload="metadata"
                        poster={poster}
                        className="aspect-video w-full rounded-lg bg-black"
                      >
                        <source
                          src={resolved.url}
                          type={
                            resolved.url.match(/\.(webm)$/i)
                              ? "video/webm"
                              : resolved.url.match(/\.(ogv|ogg)$/i)
                                ? "video/ogg"
                                : "video/mp4"
                          }
                        />
                        Votre navigateur ne peut pas lire cette vidéo.{" "}
                        <a
                          href={resolved.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline"
                        >
                          Ouvrir la vidéo
                        </a>
                      </video>
                    ) : resolved?.kind === "link" ? (
                      <div className="grid aspect-video place-items-center gap-2 rounded-lg bg-muted px-6 text-center">
                        <p className="max-w-xl text-sm text-muted-foreground">
                          L’intégration n’est pas disponible pour cette
                          plateforme. La vidéo reste accessible par son lien.
                        </p>
                        <a
                          href={resolved.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-background"
                        >
                          Ouvrir la vidéo <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    ) : video.url.trim() ? (
                      <div className="grid aspect-video place-items-center rounded-lg bg-muted px-6 text-center text-sm text-muted-foreground">
                        Cette URL vidéo n’est pas valide.{" "}
                        {edit && "Corrigez-la ou retirez cette vidéo."}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {(edit || visibleFrames.length > 0) && (
          <section className="mt-20 space-y-8 border-t pt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Site, prototype ou expérience
                </p>
                <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
                  Aperçus web
                </h2>
              </div>
              {edit && (
                <button
                  type="button"
                  onClick={() => addFrame(i)}
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"
                >
                  <Plus className="h-4 w-4" /> Ajouter un aperçu web
                </button>
              )}
            </div>

            {visibleFrames.length > 0 ? (
              <div className="space-y-10">
                {visibleFrames.map(({ frame, frameIndex }) => (
                  <WebsiteFrame
                    key={frame.id || frameIndex}
                    frame={frame}
                    edit={edit}
                    onChange={(patch) => setFrame(i, frameIndex, patch)}
                    onRemove={() => removeFrame(i, frameIndex)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                Ajoutez une URL pour intégrer le site, choisir son format et
                verrouiller le cadrage.
              </div>
            )}
          </section>
        )}

        {!edit && (
          <nav className="mt-24 flex justify-between border-t pt-6 text-2xl font-medium tracking-tight md:text-4xl">
            <Link
              to="/projets/$slug"
              params={{ slug: String(data.works[prev]?.slug ?? prev) }}
              className="text-muted-foreground hover:text-foreground"
            >
              ← {data.works[prev]?.title}
            </Link>
            <Link
              to="/projets/$slug"
              params={{ slug: String(data.works[next]?.slug ?? next) }}
              className="hover:text-muted-foreground"
            >
              {data.works[next]?.title} →
            </Link>
          </nav>
        )}
      </main>
      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs text-muted-foreground">
        <span>Portfolio — {data.name.replace(/\n/g, " ")}</span>
        <nav
          aria-label="Liens de pied de page"
          className="flex items-center gap-5"
        >
          {contactHref && (
            <a href={contactHref} className="hover:text-foreground">
              Contact
            </a>
          )}
          <a href="#top" className="hover:text-foreground">
            Retour en haut ↑
          </a>
        </nav>
      </footer>

      <EditorToolbar />
    </div>
  );
}

function NarrativeField({
  label,
  value,
  edit,
  onChange,
}: {
  label: string;
  value: string;
  edit: boolean;
  onChange: (value: string) => void;
}) {
  if (!edit && !value.trim()) return null;

  return (
    <section className="space-y-2">
      {edit ? (
        <Editable
          edit
          label={label}
          value={value}
          onChange={onChange}
          multiline
          placeholder={`${label} du projet`}
        />
      ) : (
        <>
          <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
            {label}
          </h2>
          <p className="whitespace-pre-line text-base leading-relaxed">
            {value}
          </p>
        </>
      )}
    </section>
  );
}
