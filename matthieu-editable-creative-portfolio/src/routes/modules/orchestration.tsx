import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  calculateDemoSteps,
  normalizeDemoSteps,
  type DemoStep,
} from "@/lib/orchestration-demo";
export const Route = createFileRoute("/modules/orchestration")({
  component: Orchestration,
  head: () => ({
    meta: [
      { title: "Déroulé du jour J — AIME WEDDING" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});
const defaults = normalizeDemoSteps([
  { title: "Accueil des invités", duration: 30 },
  { title: "Cérémonie", duration: 45 },
  { title: "Photos de groupe", duration: 40 },
  { title: "Cocktail", duration: 90 },
]);
const key = "aime-orchestration-demo:v1";
const time = (n: number) =>
  `${String(Math.floor((n % 1440) / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}${n >= 1440 ? ` (J+${Math.floor(n / 1440)})` : ""}`;
function Orchestration() {
  const [start, setStart] = useState("14:00");
  const [steps, setSteps] = useState<DemoStep[]>(defaults);
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const [status, setStatus] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const data = JSON.parse(raw);
        if (
          typeof data.start !== "string" ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.start)
        )
          throw new Error();
        setStart(data.start);
        setSteps(normalizeDemoSteps(data.steps));
      }
    } catch {
      setCanSave(false);
      setStatus(
        "Brouillon illisible ou stockage inaccessible. Importez une copie avant de remplacer les données.",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || !canSave) return;
    try {
      localStorage.setItem(key, JSON.stringify({ start, steps }));
    } catch {
      setStatus("Enregistrement local impossible. Exportez une copie.");
    }
  }, [ready, canSave, start, steps]);
  const [hours, minutes] = start.split(":").map(Number);
  const list = calculateDemoSteps((hours || 0) * 60 + (minutes || 0), steps);
  const patch = (id: string, change: Partial<DemoStep>) =>
    setSteps((items) =>
      items.map((s) => (s.id === id ? { ...s, ...change } : s)),
    );
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { type: "aime-orchestration", version: 1, start, steps },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "orchestration-jour-j.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importData = async (event: ChangeEvent<HTMLInputElement>) => {
    const f = event.target.files?.[0];
    event.target.value = "";
    if (!f) return;
    try {
      if (f.size > 100_000) throw new Error();
      const v = JSON.parse(await f.text());
      if (
        v.type !== "aime-orchestration" ||
        v.version !== 1 ||
        typeof v.start !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.start)
      )
        throw new Error();
      const next = normalizeDemoSteps(v.steps);
      if (!window.confirm("Remplacer ce déroulé par le fichier importé ?"))
        return;
      setSteps(next);
      setStart(v.start);
      setCanSave(true);
      setStatus("Déroulé importé.");
    } catch {
      setStatus("Fichier de déroulé invalide.");
    }
  };
  return (
    <main className="module-demo-page orchestration-demo">
      <a href="/#outils" className="module-demo-back">
        ← Retour aux outils
      </a>
      <p className="module-demo-kicker">MODULE INDÉPENDANT · DÉMONSTRATION</p>
      <h1>Le fil du jour J.</h1>
      <p className="module-demo-lead">
        Reliez chaque étape au début ou à la fin d’une étape précédente, ou au
        départ de la journée. Un délai permet de créer une marge ; plusieurs
        étapes peuvent se dérouler simultanément. Les horaires dépendants se
        recalculent automatiquement. Ceci reste une simulation à vérifier avec
        les intervenants.
      </p>
      <div className="orchestration-demo__start">
        <label>
          Heure de départ{" "}
          <input
            type="time"
            value={start}
            onChange={(e) => {
              if (e.target.value) setStart(e.target.value);
            }}
          />
        </label>
      </div>
      <div className="orchestration-demo__list">
        {list.map(({ step, begin, end }, index) => (
          <article key={step.id}>
            <div className="orchestration-demo__time">
              {time(begin)} <span>→</span> {time(end)}
            </div>
            <label>
              Étape{" "}
              <input
                value={step.title}
                maxLength={100}
                onChange={(e) => patch(step.id, { title: e.target.value })}
              />
            </label>
            <label>
              Durée en minutes{" "}
              <input
                type="number"
                min="0"
                max="600"
                value={step.duration}
                onChange={(e) =>
                  patch(step.id, {
                    duration: Math.max(
                      0,
                      Math.min(600, Number(e.target.value) || 0),
                    ),
                  })
                }
              />
            </label>
            <label>
              Dépend de{" "}
              <select
                value={step.afterId}
                onChange={(e) => patch(step.id, { afterId: e.target.value })}
              >
                <option value="">Départ de la journée</option>
                {steps.slice(0, index).map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.title || "Étape sans titre"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              À partir du{" "}
              <select
                value={step.relation}
                onChange={(e) =>
                  patch(step.id, {
                    relation: e.target.value === "start" ? "start" : "end",
                  })
                }
                disabled={!step.afterId}
              >
                <option value="end">Fin de l’étape</option>
                <option value="start">Début de l’étape</option>
              </select>
            </label>
            <label>
              Marge en minutes{" "}
              <input
                type="number"
                min="0"
                max="600"
                value={step.offset}
                onChange={(e) =>
                  patch(step.id, {
                    offset: Math.max(
                      0,
                      Math.min(600, Number(e.target.value) || 0),
                    ),
                  })
                }
              />
            </label>
            <button
              type="button"
              onClick={() => {
                if (
                  steps.some((s) => s.afterId === step.id) &&
                  !window.confirm(
                    "Les étapes liées seront replacées au départ de la journée. Continuer ?",
                  )
                )
                  return;
                setSteps(
                  steps
                    .filter((s) => s.id !== step.id)
                    .map((s) =>
                      s.afterId === step.id ? { ...s, afterId: "" } : s,
                    ),
                );
              }}
            >
              Retirer
            </button>
          </article>
        ))}
      </div>
      <div className="module-demo-actions">
        <button
          type="button"
          disabled={steps.length >= 20}
          onClick={() =>
            setSteps([
              ...steps,
              {
                id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                title: "Nouvelle étape",
                duration: 30,
                afterId: steps.at(-1)?.id ?? "",
                relation: "end",
                offset: 0,
              },
            ])
          }
        >
          + Ajouter une étape
        </button>
        <button type="button" onClick={exportData}>
          Exporter le déroulé
        </button>
        <button type="button" onClick={() => file.current?.click()}>
          Importer
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={importData}
        />
        <a href="/?demande=Orchestration%20du%20jour%20J#travaux">
          Parler de votre projet ↗
        </a>
      </div>
      <p className="module-demo-disclaimer" role="status">
        {status ||
          "Exemple indépendant enregistré localement, sans synchronisation avec l’atelier mariage. Évitez les données sensibles."}
      </p>
    </main>
  );
}
