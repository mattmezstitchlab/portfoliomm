import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ProviderModule } from "@/components/providers/ProviderModule";
import {
  isModuleKind,
  MODULE_DEMOS,
  MODULE_LABELS,
} from "@/lib/provider-modules";
import {
  PROVIDER_PRESETS,
  providerProfile,
  providerStorageKey,
  type ProviderId,
} from "@/lib/provider-presets";
import { PROVIDER_MODULES, parseModuleItems } from "@/lib/provider-modules";
import { normalizeCatererProfile } from "@/lib/caterer-profile";
import providerCss from "@/components/providers/caterer-profile.css?inline";
export const Route = createFileRoute("/modules/$module")({
  loader: ({ params }) => {
    if (!isModuleKind(params.module)) throw notFound();
    return { kind: params.module };
  },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: ModulePage,
});
function ModulePage() {
  const { kind } = Route.useLoaderData();
  const [raw, setRaw] = useState("");
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState("");
  const key = `aime-module-demo:${kind}:v1`;
  useEffect(() => {
    setReady(false);
    try {
      setRaw(localStorage.getItem(key) ?? "");
      setTitle(localStorage.getItem(`${key}:title`) ?? "");
      setDescription(localStorage.getItem(`${key}:description`) ?? "");
    } catch {
      setMessage("Stockage local inaccessible.");
    }
    setReady(true);
  }, [key]);
  const update = (value: string) => {
    setRaw(value);
    try {
      localStorage.setItem(key, value);
      setMessage("Brouillon enregistré dans ce navigateur.");
    } catch {
      setMessage("Enregistrement impossible dans ce navigateur.");
    }
  };
  const saveMeta = (field: "title" | "description", value: string) => {
    if (field === "title") setTitle(value);
    else setDescription(value);
    try {
      localStorage.setItem(`${key}:${field}`, value);
      setMessage("Brouillon enregistré dans ce navigateur.");
    } catch {
      setMessage("Enregistrement local impossible : exportez une copie.");
    }
  };
  const exportProject = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            type: "aime-module-demo",
            version: 1,
            kind,
            raw,
            title,
            description,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `module-${kind}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importProject = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    try {
      if (selected.size > 5_000_000) throw new Error();
      const data = JSON.parse(await selected.text());
      if (
        data?.type !== "aime-module-demo" ||
        data.version !== 1 ||
        data.kind !== kind ||
        typeof data.raw !== "string" ||
        data.raw.length > 4_500_000 ||
        typeof data.title !== "string" ||
        typeof data.description !== "string"
      )
        throw new Error();
      if (!window.confirm("Remplacer le brouillon de ce module ?")) return;
      update(data.raw);
      saveMeta("title", data.title.slice(0, 160));
      saveMeta("description", data.description.slice(0, 1000));
    } catch {
      setMessage("Fichier invalide ou destiné à un autre module.");
    }
  };
  const copyToProfile = () => {
    const profession = target as ProviderId;
    if (
      !Object.hasOwn(PROVIDER_PRESETS, profession) ||
      PROVIDER_MODULES[profession].kind !== kind
    ) {
      setMessage("Choisissez un métier compatible.");
      return;
    }
    if (
      !window.confirm(
        `Remplacer le contenu du module de la vitrine ${PROVIDER_PRESETS[profession].label} ? Les autres champs et notes privées seront conservés.`,
      )
    )
      return;
    try {
      const storageKey = providerStorageKey(profession);
      const saved = localStorage.getItem(storageKey);
      const profile = saved
        ? normalizeCatererProfile(JSON.parse(saved))
        : providerProfile(profession);
      profile.moduleItems = JSON.stringify(
        parseModuleItems(raw, MODULE_DEMOS[kind].items),
      );
      profile.moduleTitle = title || MODULE_DEMOS[kind].title;
      profile.moduleDescription = description || MODULE_DEMOS[kind].description;
      localStorage.setItem(storageKey, JSON.stringify(profile));
      setMessage(
        `Module copié dans le brouillon ${PROVIDER_PRESETS[profession].label}. Les changements futurs ne sont pas synchronisés.`,
      );
    } catch {
      setMessage(
        "Copie impossible : stockage plein ou brouillon illisible. Aucune donnée existante n’a été remplacée.",
      );
    }
  };
  return (
    <main className="module-demo-page">
      <style>{providerCss}</style>
      <a href="/#outils" className="module-demo-back">
        ← Retour aux outils
      </a>
      <p className="module-demo-kicker">MODULE INDÉPENDANT · DÉMONSTRATION</p>
      <h1>{MODULE_LABELS[kind]}</h1>
      <p className="module-demo-lead">
        Un exemple fictif à essayer et personnaliser. Son brouillon est
        indépendant des vitrines prestataires, avec possibilité de le copier.
        AIME WEDDING adapte et met en place les modules au cas par cas.
      </p>
      <div className="module-demo-actions">
        <button
          type="button"
          onClick={() => {
            if (!editing) {
              setTitle((current) => current || MODULE_DEMOS[kind].title);
              setDescription(
                (current) => current || MODULE_DEMOS[kind].description,
              );
            }
            setEditing(!editing);
          }}
          disabled={!ready}
        >
          {editing ? "Voir l’aperçu" : "Modifier l’exemple"}
        </button>
        <button type="button" onClick={exportProject}>
          Exporter le brouillon
        </button>
        <button type="button" onClick={() => file.current?.click()}>
          Importer
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={importProject}
        />
        <a
          href={`/?demande=${encodeURIComponent("Module sur mesure")}#travaux`}
        >
          Parler de votre projet ↗
        </a>
      </div>
      <div className="module-demo-copy">
        <label>
          Copier dans une vitrine compatible{" "}
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Choisir un métier…</option>
            {(Object.keys(PROVIDER_PRESETS) as ProviderId[])
              .filter((id) => PROVIDER_MODULES[id].kind === kind)
              .map((id) => (
                <option key={id} value={id}>
                  {PROVIDER_PRESETS[id].label}
                </option>
              ))}
          </select>
        </label>
        <button type="button" onClick={copyToProfile}>
          Copier vers la vitrine
        </button>
        <p>
          Copie ponctuelle après confirmation, sans synchronisation automatique.
          Le contenu du module de la vitrine choisie sera remplacé.
        </p>
      </div>
      <p className="module-demo-message" role="status">
        {message}
      </p>
      <ProviderModule
        config={MODULE_DEMOS[kind]}
        raw={raw}
        editing={editing}
        onChange={update}
        title={editing ? title : title || MODULE_DEMOS[kind].title}
        description={
          editing ? description : description || MODULE_DEMOS[kind].description
        }
        onTitleChange={(value) => saveMeta("title", value)}
        onDescriptionChange={(value) => saveMeta("description", value)}
      />
      <p className="module-demo-disclaimer">
        Aperçu local, sans publication ni hébergement des médias. Les liens
        pointent vers leurs sources. Vérifiez les droits avant diffusion.
      </p>
    </main>
  );
}
