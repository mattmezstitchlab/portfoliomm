import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { EditorToolbar } from "@/components/EditorToolbar";
import { ImageField } from "@/components/ImageField";
import { useEditor } from "@/components/editor/editor-context";
import { isUsableImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Matthieu Laurent Lecointre — Portfolio" },
      {
        name: "description",
        content: "Portfolio de Matthieu Laurent Lecointre, créatif.",
      },
    ],
  }),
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

  return (
    <div
      className={cn(
        "min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16",
        edit && "pb-40 pt-5",
      )}
    >
      <header className="grid grid-cols-2 gap-4 py-5 text-sm md:grid-cols-4">
        <span className="font-medium">M. L. Lecointre°</span>
        <span className="hidden md:block">{data.role}</span>
        <nav className="hidden gap-4 md:flex">
          <a href="#travaux" className="border-b border-foreground">
            Travaux
          </a>
          <a href="#info">Info</a>
        </nav>
        <div className="flex items-center justify-end gap-4">
          <a href={`mailto:${data.email}`} className="hidden md:inline">
            {data.email}
          </a>
          <EditBar />
        </div>
      </header>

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
              ) : (
                <a
                  key={i}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {l.label}
                </a>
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
            Travaux choisis<sup className="text-sm">({data.works.length})</sup>
          </h2>
          <div className="flex gap-8 text-3xl font-medium tracking-tight md:text-4xl">
            {(["Grille", "Liste"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={view === v ? "" : "text-muted-foreground/50"}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {view === "Grille" ? (
          <div className="grid grid-cols-2 gap-1 md:grid-cols-3">
            {data.works.map((w, i) => (
              <figure key={i} className="group">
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
                    to="/projets/$index"
                    params={{ index: String(i) }}
                    className="block aspect-[4/5] overflow-hidden bg-muted"
                  >
                    <img
                      src={w.image}
                      alt={w.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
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
                          to="/projets/$index"
                          params={{ index: String(i) }}
                          className="rounded-full border px-2.5 py-1 text-[11px] hover:bg-muted"
                        >
                          Détail du projet
                        </Link>
                        <button
                          type="button"
                          onClick={() => moveWork(i, -1)}
                          disabled={i === 0}
                          title="Déplacer avant"
                          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveWork(i, 1)}
                          disabled={i === data.works.length - 1}
                          title="Déplacer après"
                          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeWork(i)}
                          title="Supprimer le projet"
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
        ) : (
          <ul className="border-t">
            {data.works.map((w, i) => (
              <li key={i} className="border-b text-lg">
                {edit ? (
                  <div className="grid grid-cols-3 items-center gap-3 py-3">
                    <Editable
                      edit
                      value={w.title}
                      onChange={(v) => setWork(i, { title: v })}
                    />
                    <Editable
                      edit
                      value={w.category}
                      onChange={(v) => setWork(i, { category: v })}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Editable
                        edit
                        value={w.year}
                        onChange={(v) => setWork(i, { year: v })}
                        className="text-right"
                      />
                      <button
                        type="button"
                        onClick={() => removeWork(i)}
                        className="text-destructive"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to="/projets/$index"
                    params={{ index: String(i) }}
                    className="grid grid-cols-3 py-4 hover:text-muted-foreground"
                  >
                    <span className="font-medium">{w.title}</span>
                    <span className="text-muted-foreground">{w.category}</span>
                    <span className="text-right text-muted-foreground">
                      {w.year}
                    </span>
                  </Link>
                )}
              </li>
            ))}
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
        </div>
      </section>

      <EditorToolbar />
    </div>
  );
}
