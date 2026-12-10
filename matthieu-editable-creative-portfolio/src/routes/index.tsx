import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Editable } from "@/components/Editable";
import { EditBar } from "@/components/EditBar";
import { DEFAULT, u, usePortfolio, useSave, type Data, type Work } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Matthieu Laurent Lecointre — Portfolio" },
      { name: "description", content: "Portfolio de Matthieu Laurent Lecointre, créatif." },
    ],
  }),
  component: Index,
});

function Index() {
  const q = usePortfolio();
  const save = useSave();
  const [data, setData] = useState<Data>(DEFAULT);
  const [edit, setEdit] = useState(false);
  useEffect(() => { if (q.data && !edit) setData(q.data.content); }, [q.data, edit]);
  const [view, setView] = useState<"Grille" | "Liste">("Grille");

  const set = <K extends keyof Data>(k: K, v: Data[K]) => setData((d) => ({ ...d, [k]: v }));
  const setWork = (i: number, w: Partial<Work>) => set("works", data.works.map((x, j) => (j === i ? { ...x, ...w } : x)));

  return (
    <div className="min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16">
      <header className="grid grid-cols-2 gap-4 py-5 text-sm md:grid-cols-4">
        <span className="font-medium">M. L. Lecointre°</span>
        <span className="hidden md:block">{data.role}</span>
        <nav className="hidden gap-4 md:flex">
          <a href="#travaux" className="border-b border-foreground">Travaux</a>
          <a href="#info">Info</a>
        </nav>
        <div className="flex items-center justify-end gap-4">
          <a href={`mailto:${data.email}`} className="hidden md:inline">{data.email}</a>
          <EditBar edit={edit} setEdit={setEdit} onSave={() => save(data)} />
        </div>
      </header>

      {edit && <p className="mb-4 rounded bg-muted p-3 text-xs text-muted-foreground">Mode édition : cliquez sur les textes pour les changer. Pensez à cliquer sur « Enregistrer ». Cliquez sur une image pour modifier le détail du projet.</p>}

      <section className="pt-16 md:pt-28">
        <h1 className="text-[13vw] font-semibold leading-[0.9] tracking-[-0.05em] md:text-[9vw]">
          Matthieu Laurent<br />Lecointre<sup className="align-super text-[0.35em]">°</sup>
        </h1>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="max-w-3xl text-3xl font-medium leading-tight tracking-tight md:text-5xl">
            <Editable edit={edit} value={data.intro} onChange={(v) => set("intro", v)} />{" "}
            <Editable edit={edit} value={data.introMuted} onChange={(v) => set("introMuted", v)} className="text-muted-foreground" multiline />
          </div>
          <div className="flex gap-5 text-sm md:justify-end">
            {data.links.map((l, i) => edit ? (
              <div key={i} className="flex w-40 flex-col gap-1">
                <Editable edit value={l.label} onChange={(v) => set("links", data.links.map((x, j) => j === i ? { ...x, label: v } : x))} />
                <Editable edit value={l.url} onChange={(v) => set("links", data.links.map((x, j) => j === i ? { ...x, url: v } : x))} className="text-xs" />
              </div>
            ) : <a key={i} href={l.url} target="_blank" rel="noreferrer" className="hover:underline">{l.label}</a>)}
          </div>
        </div>
      </section>

      <section id="travaux" className="pt-24 md:pt-36">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-medium tracking-tight md:text-4xl">Travaux choisis<sup className="text-sm">({data.works.length})</sup></h2>
          <div className="flex gap-8 text-3xl font-medium tracking-tight md:text-4xl">
            {(["Grille", "Liste"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={view === v ? "" : "text-muted-foreground/50"}>{v}</button>
            ))}
          </div>
        </div>

        {view === "Grille" ? (
          <div className="grid grid-cols-2 gap-1 md:grid-cols-3">
            {data.works.map((w, i) => (
              <figure key={i} className="group">
                <Link to="/projets/$index" params={{ index: String(i) }} className="block aspect-[4/5] overflow-hidden bg-muted">
                  <img src={w.image} alt={w.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </Link>
                <figcaption className="flex justify-between gap-2 py-2 text-sm">
                  {edit ? (
                    <div className="flex w-full flex-col gap-1">
                      <Editable edit value={w.title} onChange={(v) => setWork(i, { title: v })} />
                      <Editable edit value={w.category} onChange={(v) => setWork(i, { category: v })} />
                      <Editable edit value={w.year} onChange={(v) => setWork(i, { year: v })} />
                      <Editable edit value={w.image} onChange={(v) => setWork(i, { image: v })} className="text-xs" />
                      <button onClick={() => set("works", data.works.filter((_, j) => j !== i))} className="text-left text-xs text-destructive">Supprimer</button>
                    </div>
                  ) : (<><span className="font-medium">{w.title}</span><span className="text-muted-foreground">{w.category} · {w.year}</span></>)}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <ul className="border-t">
            {data.works.map((w, i) => (
              <li key={i} className="border-b text-lg"><Link to="/projets/$index" params={{ index: String(i) }} className="grid grid-cols-3 py-4 hover:text-muted-foreground">
                <span className="font-medium">{w.title}</span><span className="text-muted-foreground">{w.category}</span><span className="text-right text-muted-foreground">{w.year}</span>
              </Link></li>
            ))}
          </ul>
        )}
        {edit && (
          <button onClick={() => set("works", [...data.works, { title: "Nouveau projet", category: "Catégorie", year: "2026", image: u("photo-1579546929518-9e396f3cc809"), description: "", gallery: [] } satisfies Work])} className="mt-6 rounded-full border px-4 py-2 text-sm">+ Ajouter un projet</button>
        )}
      </section>

      <section id="info" className="grid gap-8 pt-32 md:grid-cols-2">
        <h2 className="text-3xl font-medium tracking-tight md:text-4xl">Info</h2>
        <div className="space-y-6 text-xl leading-snug">
          <div><Editable edit={edit} value={data.about} onChange={(v) => set("about", v)} multiline /></div>
          <p>{edit ? <Editable edit value={data.email} onChange={(v) => set("email", v)} /> : <a href={`mailto:${data.email}`} className="underline">{data.email}</a>}</p>
          
        </div>
      </section>
    </div>
  );
}
