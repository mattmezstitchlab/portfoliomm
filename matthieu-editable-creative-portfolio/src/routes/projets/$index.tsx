import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { usePortfolio, useSave, type Data, type Work } from "@/lib/portfolio";

export const Route = createFileRoute("/projets/$index")({
  head: () => ({ meta: [{ title: "Projet — Matthieu Laurent Lecointre" }] }),
  component: Project,
});

function Project() {
  const { index } = Route.useParams();
  const i = Number(index);
  const q = usePortfolio();
  const save = useSave();
  const [data, setData] = useState<Data | null>(null);
  const [edit, setEdit] = useState(false);
  useEffect(() => { if (q.data && !edit) setData(q.data.content); }, [q.data, edit]);

  if (q.isPending || !data) return <div className="min-h-screen bg-background" />;
  const w = data.works[i];
  if (!w) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background font-sans">
      <p>Projet introuvable.</p><Link to="/" className="underline">Retour</Link>
    </div>
  );
  const setW = (p: Partial<Work>) => setData({ ...data, works: data.works.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const prev = (i - 1 + data.works.length) % data.works.length;
  const next = (i + 1) % data.works.length;

  return (
    <div className="min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16">
      <header className="flex items-center justify-between py-5 text-sm">
        <Link to="/" className="font-medium">← M. L. Lecointre°</Link>
        <EditBar edit={edit} setEdit={setEdit} onSave={() => save(data)} />
      </header>

      <section className="grid gap-8 pt-16 md:grid-cols-2 md:pt-24">
        <h1 className="text-6xl font-semibold leading-[0.9] tracking-[-0.04em] md:text-8xl">
          <Editable edit={edit} value={w.title} onChange={(v) => setW({ title: v })} />
        </h1>
        <div className="space-y-6">
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Editable edit={edit} value={w.category} onChange={(v) => setW({ category: v })} />
            <Editable edit={edit} value={w.year} onChange={(v) => setW({ year: v })} />
          </div>
          <div className="whitespace-pre-line text-xl leading-snug">
            <Editable edit={edit} value={w.description} onChange={(v) => setW({ description: v })} multiline placeholder="Description du projet" />
          </div>
        </div>
      </section>

      <div className="mt-16 space-y-1">
        {edit && <Editable edit value={w.image} onChange={(v) => setW({ image: v })} className="text-xs" placeholder="Lien de l'image principale" />}
        <img src={w.image} alt={w.title} className="w-full bg-muted object-cover" />
        {w.gallery.map((g, k) => (
          <div key={k}>
            {edit && (
              <div className="flex gap-2">
                <Editable edit value={g} onChange={(v) => setW({ gallery: w.gallery.map((x, j) => (j === k ? v : x)) })} className="text-xs" />
                <button onClick={() => setW({ gallery: w.gallery.filter((_, j) => j !== k) })} className="text-xs text-destructive">Supprimer</button>
              </div>
            )}
            {g && <img src={g} alt={`${w.title} ${k + 2}`} loading="lazy" className="w-full bg-muted object-cover" />}
          </div>
        ))}
        {edit && <button onClick={() => setW({ gallery: [...w.gallery, ""] })} className="mt-4 rounded-full border px-4 py-2 text-sm">+ Ajouter une image (lien)</button>}
      </div>

      <nav className="mt-24 flex justify-between border-t pt-6 text-2xl font-medium tracking-tight md:text-4xl">
        <Link to="/projets/$index" params={{ index: String(prev) }} className="text-muted-foreground hover:text-foreground">← {data.works[prev]?.title}</Link>
        <Link to="/projets/$index" params={{ index: String(next) }} className="hover:text-muted-foreground">{data.works[next]?.title} →</Link>
      </nav>
    </div>
  );
}
