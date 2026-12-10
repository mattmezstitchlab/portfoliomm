import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { EditorToolbar } from "@/components/EditorToolbar";
import { ImageField } from "@/components/ImageField";
import { useEditor } from "@/components/editor/editor-context-store";
import { getPublishedContent } from "@/lib/portfolio";
import { homeSeo } from "@/lib/seo";
import { isUsableImage } from "@/lib/images";
import { safeFrameUrl } from "@/lib/website-frame";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  loader: async () => {
    const { title, description, url, image, imageAlt } = homeSeo(
      await getPublishedContent(),
    );
    return { title, description, url, image, imageAlt };
  },
  head: ({ loaderData }) => {
    const seo = loaderData ?? {
      title: "Matthieu Laurent Lecointre — Directeur artistique",
      description:
        "Portfolio de Matthieu Laurent Lecointre : identité visuelle, photographie et direction artistique.",
      url: "https://portfolio.lemondeaime.com/",
      image: null,
      imageAlt: "Portfolio de Matthieu Laurent Lecointre",
    };
    return {
      meta: [
        { title: seo.title },
        { name: "author", content: "Matthieu Laurent Lecointre" },
        { name: "description", content: seo.description },
        { property: "og:site_name", content: "Matthieu Laurent Lecointre" },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "fr_FR" },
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
        { name: "twitter:title", content: seo.title },
        { name: "twitter:description", content: seo.description },
      ],
      links: [{ rel: "canonical", href: seo.url }],
    };
  },
  component: Index,
});

function Index() {
  const {
    content: data,
    edit,
    set,
    setWork,
    addWork,
    removeWork,
    moveWork,
    setLink,
    addLink,
    removeLink,
  } = useEditor();
  const [view, setView] = useState<"Grille" | "Liste">("Grille");
  const [categoryFilter, setCategoryFilter] = useState("Toutes");
  const categories = Array.from(
    new Set(data.works.map((work) => work.category.trim()).filter(Boolean)),
  );
  const activeCategory =
    categoryFilter === "Toutes" || categories.includes(categoryFilter)
      ? categoryFilter
      : "Toutes";
  const visibleWorks = data.works
    .map((work, index) => ({ work, index }))
    .filter(
      ({ work }) =>
        activeCategory === "Toutes" || work.category.trim() === activeCategory,
    );
  const email = data.email.trim();
  const contactHref = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? `mailto:${email}`
    : null;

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
        className="grid grid-cols-2 gap-4 py-5 text-sm md:grid-cols-4"
      >
        <div className="font-medium">
          {edit ? (
            <Editable
              edit
              label="Nom court du site"
              value={data.brand}
              onChange={(value) => set("brand", value)}
            />
          ) : (
            data.brand
          )}
        </div>
        <div className="hidden md:block">
          {edit ? (
            <Editable
              edit
              label="Rôle"
              value={data.role}
              onChange={(value) => set("role", value)}
            />
          ) : (
            data.role
          )}
        </div>
        <nav
          aria-label="Navigation principale"
          className="hidden gap-4 md:flex"
        >
          <a href="#travaux" className="border-b border-foreground">
            Travaux
          </a>
          <a href="#info">Info</a>
          <Link
            to="/mariage"
            className="transition-colors hover:text-muted-foreground"
          >
            Mariage
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-4">
          {contactHref && (
            <a href={contactHref} className="hidden md:inline">
              {email}
            </a>
          )}
          <EditBar />
        </div>
        <nav
          aria-label="Navigation principale"
          className="col-span-2 flex gap-5 text-xs md:hidden"
        >
          <a href="#travaux" className="underline underline-offset-4">
            Travaux
          </a>
          <a href="#info">Info</a>
          <Link to="/mariage">Mariage</Link>
          {contactHref && <a href={contactHref}>Contact</a>}
        </nav>
      </header>

      <main id="main-content">
        <section className="pt-16 md:pt-28">
          <h1 className="text-[13vw] font-semibold leading-[0.9] tracking-[-0.05em] md:text-[9vw]">
            {edit ? (
              <Editable
                edit
                multiline
                value={data.name}
                onChange={(v) => set("name", v)}
                className="text-[13vw] font-semibold leading-[0.9] tracking-[-0.05em] md:text-[9vw]"
              />
            ) : (
              <>
                {data.name.split("\n").map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
                <sup className="align-super text-[0.35em]">°</sup>
              </>
            )}
          </h1>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div
              className={cn(
                "max-w-3xl text-3xl font-medium leading-tight tracking-tight md:text-5xl",
                edit && "space-y-2",
              )}
            >
              <Editable
                edit={edit}
                value={data.intro}
                onChange={(v) => set("intro", v)}
              />
              {!edit && " "}
              <Editable
                edit={edit}
                value={data.introMuted}
                onChange={(v) => set("introMuted", v)}
                className="text-muted-foreground"
                multiline
              />
            </div>
            <div
              className={cn(
                "flex gap-5 text-sm",
                edit ? "flex-wrap md:justify-end" : "md:justify-end",
              )}
            >
              {data.links.map((l, i) =>
                edit ? (
                  <div
                    key={i}
                    className="flex w-40 flex-col gap-1 rounded border border-dashed border-ring/70 p-2"
                  >
                    <Editable
                      edit
                      label="Libellé"
                      value={l.label}
                      onChange={(v) => setLink(i, { label: v })}
                    />
                    <Editable
                      edit
                      label="Lien"
                      value={l.url}
                      onChange={(v) => setLink(i, { url: v })}
                      className="text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(i)}
                      className="mt-1 inline-flex items-center gap-1 text-left text-[11px] text-destructive"
                    >
                      <Trash2 className="h-3 w-3" /> Supprimer
                    </button>
                  </div>
                ) : safeFrameUrl(l.url) ? (
                  <a
                    key={i}
                    href={safeFrameUrl(l.url)!}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline"
                  >
                    {l.label}
                  </a>
                ) : (
                  <span
                    key={i}
                    className="text-muted-foreground"
                    title="Lien invalide"
                  >
                    {l.label}
                  </span>
                ),
              )}
              {edit && (
                <button
                  type="button"
                  onClick={addLink}
                  className="inline-flex h-fit items-center gap-1 rounded-full border px-3 py-1 text-xs"
                >
                  <Plus className="h-3 w-3" /> Lien
                </button>
              )}
            </div>
          </div>
        </section>

        <section id="travaux" className="pt-24 md:pt-36">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
              Travaux choisis
              <sup className="text-sm">({data.works.length})</sup>
            </h2>
            <div
              role="group"
              aria-label="Mode d’affichage des projets"
              className="flex gap-8 text-3xl font-medium tracking-tight md:text-4xl"
            >
              {(["Grille", "Liste"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={view === v ? "" : "text-muted-foreground/50"}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {categories.length > 1 && (
            <nav
              aria-label="Filtrer les projets par catégorie"
              className="mb-5 flex flex-wrap gap-2"
            >
              {["Toutes", ...categories].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => setCategoryFilter(category)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs transition-colors",
                    activeCategory === category
                      ? "border-foreground bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {category}
                </button>
              ))}
            </nav>
          )}

          {view === "Grille" ? (
            visibleWorks.length === 0 ? (
              <p
                role="status"
                className="border-t py-10 text-sm text-muted-foreground"
              >
                {activeCategory === "Toutes"
                  ? "Aucun projet pour le moment."
                  : `Aucun projet dans la catégorie « ${activeCategory} ».`}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-1 md:grid-cols-3">
                {visibleWorks.map(({ work: w, index: i }) => (
                  <figure key={w.slug} className="group">
                    {edit ? (
                      <div className="relative">
                        <div className="block aspect-[4/5] overflow-hidden bg-muted">
                          {isUsableImage(w.image) ? (
                            <img
                              src={w.image}
                              alt={w.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-xs text-muted-foreground">
                              Aucune image
                            </div>
                          )}
                        </div>
                        <ImageField
                          className="mt-1 bg-background"
                          value={w.image}
                          onChange={(v) => setWork(i, { image: v })}
                          label="Image du projet"
                        />
                      </div>
                    ) : (
                      <Link
                        to="/projets/$slug"
                        params={{ slug: w.slug }}
                        className="block aspect-[4/5] overflow-hidden bg-muted"
                      >
                        {isUsableImage(w.image) ? (
                          <img
                            src={w.image}
                            alt={w.imageAlt || w.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-xs text-muted-foreground">
                            Visuel à venir
                          </div>
                        )}
                      </Link>
                    )}
                    <figcaption className="flex justify-between gap-2 py-2 text-sm">
                      {edit ? (
                        <div className="flex w-full flex-col gap-2">
                          <Editable
                            edit
                            label="Titre"
                            value={w.title}
                            onChange={(v) => setWork(i, { title: v })}
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <Editable
                              edit
                              label="Catégorie"
                              value={w.category}
                              onChange={(v) => setWork(i, { category: v })}
                            />
                            <Editable
                              edit
                              label="Année"
                              value={w.year}
                              onChange={(v) => setWork(i, { year: v })}
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <Link
                              to="/projets/$slug"
                              params={{ slug: w.slug }}
                              className="rounded-full border px-2.5 py-1 text-[11px] hover:bg-muted"
                            >
                              Détail du projet
                            </Link>
                            <button
                              type="button"
                              onClick={() => moveWork(i, -1)}
                              disabled={i === 0}
                              title="Déplacer avant"
                              aria-label={`Déplacer ${w.title} avant`}
                              className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveWork(i, 1)}
                              disabled={i === data.works.length - 1}
                              title="Déplacer après"
                              aria-label={`Déplacer ${w.title} après`}
                              className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeWork(i)}
                              title="Supprimer le projet"
                              aria-label={`Supprimer ${w.title}`}
                              className="ml-auto inline-flex items-center gap-1 rounded-full p-1 text-xs text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium">{w.title}</span>
                          <span className="text-muted-foreground">
                            {w.category} · {w.year}
                          </span>
                        </>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )
          ) : (
            <ul className="border-t">
              {visibleWorks.length > 0 ? (
                visibleWorks.map(({ work: w, index: i }) => (
                  <li key={w.slug} className="border-b text-lg">
                    {edit ? (
                      <div className="grid grid-cols-3 items-center gap-3 py-3">
                        <Editable
                          edit
                          label="Titre"
                          value={w.title}
                          onChange={(v) => setWork(i, { title: v })}
                        />
                        <Editable
                          edit
                          label="Catégorie"
                          value={w.category}
                          onChange={(v) => setWork(i, { category: v })}
                        />
                        <Editable
                          edit
                          label="Année"
                          value={w.year}
                          onChange={(v) => setWork(i, { year: v })}
                          className="text-right"
                        />
                        <div className="col-span-3 flex items-center justify-end gap-2">
                          <Link
                            to="/projets/$slug"
                            params={{ slug: w.slug }}
                            className="rounded-full border px-2.5 py-1 text-[11px] hover:bg-muted"
                          >
                            Détail du projet
                          </Link>
                          <button
                            type="button"
                            onClick={() => moveWork(i, -1)}
                            disabled={i === 0}
                            title="Déplacer avant"
                            aria-label={`Déplacer ${w.title} avant`}
                            className="rounded-full p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveWork(i, 1)}
                            disabled={i === data.works.length - 1}
                            title="Déplacer après"
                            aria-label={`Déplacer ${w.title} après`}
                            className="rounded-full p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeWork(i)}
                            className="rounded-full p-1 text-destructive hover:bg-destructive/10"
                            title="Supprimer"
                            aria-label={`Supprimer ${w.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <Link
                        to="/projets/$slug"
                        params={{ slug: w.slug }}
                        className="grid grid-cols-3 py-4 hover:text-muted-foreground"
                      >
                        <span className="font-medium">{w.title}</span>
                        <span className="text-muted-foreground">
                          {w.category}
                        </span>
                        <span className="text-right text-muted-foreground">
                          {w.year}
                        </span>
                      </Link>
                    )}
                  </li>
                ))
              ) : (
                <li
                  role="status"
                  className="py-10 text-sm text-muted-foreground"
                >
                  {activeCategory === "Toutes"
                    ? "Aucun projet pour le moment."
                    : `Aucun projet dans la catégorie « ${activeCategory} ».`}
                </li>
              )}
            </ul>
          )}
          {edit && (
            <button
              type="button"
              onClick={addWork}
              className="mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"
            >
              <Plus className="h-4 w-4" /> Ajouter un projet
            </button>
          )}
        </section>

        <section id="info" className="grid gap-8 pt-32 md:grid-cols-2">
          <h2 className="text-3xl font-medium tracking-tight md:text-4xl">
            Info
          </h2>
          <div className="space-y-6 text-xl leading-snug">
            <div>
              <Editable
                edit={edit}
                value={data.about}
                onChange={(v) => set("about", v)}
                multiline
                label={edit ? "À propos" : undefined}
              />
            </div>
            <p>
              <Editable
                edit={edit}
                value={data.email}
                onChange={(v) => set("email", v)}
                label={edit ? "E-mail de contact" : undefined}
              />
            </p>
            {!edit && contactHref && (
              <a
                href={contactHref}
                className="inline-flex items-center gap-2 border-b border-foreground pb-1 text-base font-medium hover:text-muted-foreground"
              >
                Parlons de votre projet <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs text-muted-foreground">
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
