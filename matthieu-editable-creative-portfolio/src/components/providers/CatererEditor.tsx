import { prepareImage } from "@/lib/prepare-provider-image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  Pencil,
  Eye,
  Check,
  Download,
  Upload,
  FileDown,
  X,
} from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { PROVIDER_MODULES } from "@/lib/provider-modules";
import { inspirationImages } from "@/lib/inspiration-media";
import { CatererPage } from "./CatererPage";
import css from "./caterer-profile.css?inline";
import {
  DEFAULT_CATERER_PROFILE,
  normalizeCatererProfile,
  publicImageUrl,
  type CatererProfile,
} from "@/lib/caterer-profile";
import {
  isProviderId,
  providerProfile,
  providerStorageKey,
  type ProviderId,
} from "@/lib/provider-presets";

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function buildCatererHtml(
  profile: CatererProfile,
  origin: string,
  profession: ProviderId = "traiteur",
): string {
  const clean = normalizeCatererProfile(profile);
  clean.privateServices = "";
  clean.privateMenu = "";
  clean.privateProjects = "";
  clean.modulePrivate = "";
  for (const key of ["backgroundImage", "featureImage", "detailImage"] as const)
    clean[key] = publicImageUrl(clean[key], origin);
  const markup = renderToStaticMarkup(
    <CatererPage
      profile={clean}
      profession={profession}
      mediaOrigin={origin}
    />,
  );
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Profil professionnel</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap"><style>body{margin:0}${css}</style></head><body>${markup}</body></html>`;
}
export function CatererEditor() {
  const [profile, setProfile] = useState<CatererProfile>(
    DEFAULT_CATERER_PROFILE,
  );
  const [profession, setProfession] = useState<ProviderId>("traiteur");
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [help, setHelp] = useState(true);
  const [ready, setReady] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const [status, setStatus] = useState("");
  const [libraryTarget, setLibraryTarget] = useState<
    "backgroundImage" | "featureImage" | "detailImage" | null
  >(null);
  const [librarySearch, setLibrarySearch] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const libraryDialog = useRef<HTMLElement>(null);
  const libraryTrigger = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!libraryTarget) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const trap = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setLibraryTarget(null);
        return;
      }
      if (event.key !== "Tab" || !libraryDialog.current) return;
      const controls = Array.from(
        libraryDialog.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!controls.length) return;
      const first = controls[0]!;
      const last = controls[controls.length - 1]!;
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !libraryDialog.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !libraryDialog.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      libraryTrigger.current?.focus();
    };
  }, [libraryTarget]);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("metier");
    const id = isProviderId(value) ? value : "traiteur";
    setProfession(id);
    try {
      const saved = localStorage.getItem(providerStorageKey(id));
      setProfile(
        saved
          ? normalizeCatererProfile(JSON.parse(saved))
          : providerProfile(id),
      );
    } catch {
      setCanSave(false);
      setStatus(
        "Brouillon illisible ou stockage inaccessible : importez une sauvegarde ou vérifiez le navigateur.",
      );
    } finally {
      setReady(true);
    }
  }, []);
  useEffect(() => {
    if (!ready || !canSave || !dirty) return;
    try {
      localStorage.setItem(
        providerStorageKey(profession),
        JSON.stringify(profile),
      );
      setStatus("Brouillon enregistré dans ce navigateur.");
    } catch {
      setStatus(
        "Sauvegarde locale impossible. Téléchargez une copie du projet avant de quitter ou réduisez vos images.",
      );
    }
  }, [profile, ready, canSave, dirty, profession]);
  useEffect(() => {
    if (status !== "Brouillon enregistré dans ce navigateur.") return;
    const timer = window.setTimeout(() => setStatus(""), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);
  const update = (key: keyof CatererProfile, value: string) => {
    setDirty(true);
    setProfile((current) => ({ ...current, [key]: value }));
  };
  const changeImage = async (
    key: "backgroundImage" | "featureImage" | "detailImage",
    selected: File,
  ) => {
    try {
      update(key, await prepareImage(selected));
    } catch (error) {
      setStatus(
        error instanceof Error && error.message
          ? error.message
          : "Image impossible à lire. Choisissez une autre image.",
      );
    }
  };
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    try {
      const parsed = JSON.parse(await selected.text());
      if (
        parsed?.type !== "aime-caterer-profile" ||
        parsed.version !== 1 ||
        !parsed.profile
      )
        throw new Error();
      if (parsed.profession && parsed.profession !== profession)
        throw new Error();
      const next = normalizeCatererProfile(parsed.profile);
      if (!window.confirm("Remplacer le brouillon actuel par ce fichier ?"))
        return;
      setProfile(next);
      setCanSave(true);
      setDirty(true);
      setStatus("Projet importé. Vérifiez vos contenus et images.");
    } catch {
      setStatus("Fichier invalide ou correspondant à un autre métier.");
    }
  };
  const startEditing = () => {
    setProfile((current) => ({
      ...current,
      moduleTitle: current.moduleTitle || PROVIDER_MODULES[profession].title,
      moduleDescription:
        current.moduleDescription || PROVIDER_MODULES[profession].description,
    }));
    setHelp(true);
    setPreview(false);
    setEditing(true);
  };
  const finishEditing = () => {
    setEditing(false);
    setPreview(false);
  };
  const exportPage = () =>
    download(
      `profil-${profession}.html`,
      buildCatererHtml(profile, window.location.origin, profession),
      "text/html;charset=utf-8",
    );
  const exportProject = () => {
    if (
      !window.confirm(
        "Le fichier projet contient vos notes privées. Ne le partagez pas avec vos visiteurs. Télécharger la copie ?",
      )
    )
      return;
    download(
      `profil-${profession}-projet.json`,
      JSON.stringify(
        { type: "aime-caterer-profile", version: 1, profession, profile },
        null,
        2,
      ),
      "application/json",
    );
  };
  return (
    <>
      <style>{css}</style>
      {libraryTarget && (
        <div
          className="provider-library-backdrop"
          onClick={() => setLibraryTarget(null)}
        >
          <section
            className="provider-library"
            ref={libraryDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="provider-library-title"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape") setLibraryTarget(null);
            }}
          >
            <div className="provider-library__head">
              <div>
                <h2 id="provider-library-title">Bibliothèque d’inspiration</h2>
                <p>
                  Choisissez une image pour cette zone. Ces visuels sont des
                  exemples : vérifiez les droits avant toute diffusion.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryTarget(null)}
                aria-label="Fermer la bibliothèque"
              >
                ✕
              </button>
            </div>
            <label>
              Rechercher une image{" "}
              <input
                autoFocus
                value={librarySearch}
                onChange={(event) => setLibrarySearch(event.target.value)}
                placeholder="Métier, lieu, cérémonie…"
              />
            </label>
            <div className="provider-library__grid">
              {inspirationImages
                .filter((item) =>
                  `${item.title} ${item.category}`
                    .toLocaleLowerCase("fr-FR")
                    .includes(librarySearch.toLocaleLowerCase("fr-FR").trim()),
                )
                .map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      update(libraryTarget, item.url);
                      if (libraryTarget === "featureImage")
                        update("featureAlt", item.alt);
                      if (libraryTarget === "detailImage")
                        update("detailAlt", item.alt);
                      setLibraryTarget(null);
                    }}
                  >
                    <img src={item.url} alt="" loading="lazy" />
                    <span>{item.title}</span>
                  </button>
                ))}
            </div>
          </section>
        </div>
      )}
      <CatererPage
        profile={profile}
        profession={profession}
        editing={editing && !preview}
        onChange={update}
        onImageFile={changeImage}
        onImageLibrary={(key) => {
          libraryTrigger.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          setLibrarySearch("");
          setLibraryTarget(key);
        }}
        headerActions={
          <div className="provider-header-actions">
            {!editing && (
              <button
                type="button"
                onClick={startEditing}
                disabled={!ready}
                className="provider-edit-trigger"
              >
                <Pencil size={14} aria-hidden="true" /> Modifier
              </button>
            )}
          </div>
        }
      />
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={importFile}
      />
      {editing && !preview && help && (
        <aside
          className="provider-edit-help"
          aria-label="Aide à la modification"
        >
          <span className="provider-help-dot" aria-hidden="true" />
          <p>
            <strong>Mode édition.</strong> Modifiez les textes sur place et
            choisissez une image pour la remplacer. Les « + » contiennent vos
            notes privées. Utilisez « Aperçu » pour voir votre page. Les
            modifications sont enregistrées automatiquement dans ce navigateur,
            sans chiffrement : évitez les données sensibles. Le fichier projet
            contient les notes privées ; la page publique téléchargée les exclut
            et doit être hébergée manuellement.
          </p>
          <button
            type="button"
            aria-label="Masquer l’aide"
            onClick={() => setHelp(false)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </aside>
      )}
      {editing && (
        <div className="provider-toolbar-wrapper">
          <div
            className="provider-toolbar"
            role="toolbar"
            aria-label="Outils du profil"
          >
            <button
              type="button"
              onClick={() => setPreview(!preview)}
              aria-pressed={preview}
            >
              {preview ? (
                <Pencil size={15} aria-hidden="true" />
              ) : (
                <Eye size={15} aria-hidden="true" />
              )}
              {preview ? "Éditer" : "Aperçu"}
            </button>
            <span className="provider-toolbar-separator" aria-hidden="true" />
            <button
              type="button"
              onClick={exportPage}
              title="Télécharger la page publique sans notes privées"
            >
              <FileDown size={15} aria-hidden="true" />
              Page publique
            </button>
            <button
              type="button"
              onClick={exportProject}
              title="Sauvegarder le projet, notes privées comprises"
            >
              <Download size={15} aria-hidden="true" />
              Projet
            </button>
            <button
              type="button"
              onClick={() => file.current?.click()}
              title="Importer une sauvegarde de projet"
            >
              <Upload size={15} aria-hidden="true" />
              Importer
            </button>
            <button
              type="button"
              className="provider-toolbar-done"
              onClick={finishEditing}
            >
              <Check size={15} aria-hidden="true" />
              Terminer
            </button>
          </div>
        </div>
      )}
      {status && (
        <div
          className={`provider-status${editing ? " is-editing" : ""}`}
          role="status"
        >
          {status}
        </div>
      )}
      {editing && (
        <p className="provider-privacy-note">
          Le HTML public ne contient pas vos notes privées et doit être hébergé
          manuellement. Le fichier projet contient vos notes : ne le partagez
          pas.
        </p>
      )}
    </>
  );
}
