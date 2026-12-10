import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Eye, Plus, Trash2 } from "lucide-react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { EditorToolbar } from "@/components/EditorToolbar";
import { ImageField } from "@/components/ImageField";
import { useEditor } from "@/components/editor/editor-context";
import { isUsableImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projets/$index")({
  head: () => ({ meta: [{ title: "Projet — Matthieu Laurent Lecointre" }] }),
  component: Project,
});

function Project() {
  const { index } = Route.useParams();
  const i = Number(index);
  const { content: data, edit, setWork } = useEditor();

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
  const prev = (i - 1 + data.works.length) % data.works.length;
  const next = (i + 1) % data.works.length;

  return (
    <div
      className={cn(
        "min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16",
        edit && "pb-40 pt-5",
      )}
    >
      <header className="flex items-center justify-between py-5 text-sm">
        <Link to="/" className="inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="h-4 w-4" /> M. L. Lecointre°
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

      <section className="grid gap-8 pt-16 md:grid-cols-2 md:pt-24">
        <h1 className="text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-8xl">
          <Editable
            edit={edit}
            value={w.title}
            onChange={(v) => setW({ title: v })}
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

      <div className="mt-16 space-y-1">
        {edit && (
          <ImageField
            value={w.image}
            onChange={(v) => setW({ image: v })}
            label="Image principale"
            className="mb-3"
          />
        )}
        {isUsableImage(w.image) ? (
          <img
            src={w.image}
            alt={w.title}
            className="w-full bg-muted object-cover"
          />
        ) : (
          <div className="grid aspect-[16/9] w-full place-items-center bg-muted text-sm text-muted-foreground">
            Aucune image principale
          </div>
        )}
        {w.gallery.map((g, k) => (
          <div key={k}>
            {edit && (
              <div className="mb-1 flex items-start gap-2">
                <ImageField
                  className="flex-1"
                  value={g}
                  onChange={(v) =>
                    setW({
                      gallery: w.gallery.map((x, j) => (j === k ? v : x)),
                    })
                  }
                  label={`Image ${k + 2}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setW({ gallery: w.gallery.filter((_, j) => j !== k) })
                  }
                  className="mt-2 rounded-full p-1.5 text-destructive hover:bg-destructive/10"
                  title="Supprimer cette image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
            {isUsableImage(g) && (
              <img
                src={g}
                alt={`${w.title} ${k + 2}`}
                loading="lazy"
                className="w-full bg-muted object-cover"
              />
            )}
          </div>
        ))}
        {edit && (
          <button
            type="button"
            onClick={() => setW({ gallery: [...w.gallery, ""] })}
            className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"
          >
            <Plus className="h-4 w-4" /> Ajouter une image
          </button>
        )}
      </div>

      {!edit && (
        <nav className="mt-24 flex justify-between border-t pt-6 text-2xl font-medium tracking-tight md:text-4xl">
          <Link
            to="/projets/$index"
            params={{ index: String(prev) }}
            className="text-muted-foreground hover:text-foreground"
          >
            ← {data.works[prev]?.title}
          </Link>
          <Link
            to="/projets/$index"
            params={{ index: String(next) }}
            className="hover:text-muted-foreground"
          >
            {data.works[next]?.title} →
          </Link>
        </nav>
      )}

      <EditorToolbar />
    </div>
  );
}
