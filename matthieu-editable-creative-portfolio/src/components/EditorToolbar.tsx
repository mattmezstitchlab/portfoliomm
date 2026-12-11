import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Eraser,
  Eye,
  Loader2,
  Pencil,
  Redo2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { useEditor } from "@/components/editor/editor-context-store";
import { downloadJson, readJsonFile } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Barre d'édition flottante : elle n'apparaît qu'en mode édition, donc le
 * design public reste exactement identique. Enregistrer/Annuler restent
 * accessibles même très bas dans la page.
 */
export function EditorToolbar() {
  const {
    edit,
    editing,
    preview,
    dirty,
    saving,
    save,
    cancelEditing,
    togglePreview,
    undo,
    redo,
    canUndo,
    canRedo,
    status,
    error,
    content,
    importContent,
    reportError,
    clearStatus,
    mode,
    cloudError,
  } = useEditor();
  const [help, setHelp] = useState(true);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!editing) setHelp(true);
  }, [editing]);

  useEffect(() => {
    if (!status && !error) return;
    const t = setTimeout(clearStatus, 4000);
    return () => clearTimeout(t);
  }, [status, error, clearStatus]);

  if (!editing) return null;

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.currentTarget.value = "";
          if (!file) return;
          try {
            importContent(await readJsonFile(file));
          } catch (err) {
            reportError(
              err instanceof Error
                ? err.message
                : "Fichier de sauvegarde illisible",
            );
          }
        }}
      />

      {help && edit && (
        <div className="site-edit-help fixed inset-x-0 top-0 z-40 mx-auto flex max-w-3xl items-start gap-3 border border-border bg-background/95 p-3 text-xs text-muted-foreground shadow-sm backdrop-blur">
          <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <p className="flex-1">
            <strong className="font-medium text-foreground">
              Mode édition.
            </strong>{" "}
            Cliquez sur les textes pour les corriger, sur « Téléverser » pour
            remplacer une image, sur un projet pour en changer le détail. Dans
            un projet, ajoutez un aperçu web, choisissez son format et glissez
            pour recadrer. Ajoutez ou supprimez des projets, puis cliquez sur{" "}
            <strong className="font-medium text-foreground">Enregistrer</strong>
            . Utilisez « Aperçu » pour vérifier le brouillon, « Annuler » pour
            abandonner ou les flèches pour revenir sur les dernières actions.
            {cloudError ? (
              <strong className="mt-1 block font-medium text-amber-800">
                Le stockage partagé est indisponible : cette session ne
                modifiera que ce navigateur, pas le site public.
              </strong>
            ) : (
              mode === "local" &&
              " Les modifications sont enregistrées dans ce navigateur."
            )}
          </p>
          <button
            type="button"
            onClick={() => setHelp(false)}
            aria-label="Masquer l'aide"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4">
        <div className="pointer-events-auto flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-2 rounded-full border border-border bg-background/95 px-2 py-2 text-xs shadow-lg backdrop-blur">
          <button
            type="button"
            onClick={togglePreview}
            aria-pressed={preview}
            title={
              preview ? "Reprendre l’édition" : "Prévisualiser le brouillon"
            }
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {preview ? (
              <Pencil className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>{preview ? "Éditer" : "Aperçu"}</span>
          </button>
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            aria-label="Annuler la dernière action"
            title="Annuler la dernière action"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            aria-label="Rétablir la dernière action"
            title="Rétablir la dernière action"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <span className="hidden items-center gap-1.5 pl-2 text-muted-foreground sm:flex">
            {dirty ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> Non
                enregistré
              </>
            ) : (
              <>
                <Check className="h-3 w-3" /> À jour
              </>
            )}
          </span>

          <span className="mx-1 hidden h-4 w-px bg-border sm:block" />

          <button
            type="button"
            onClick={() => downloadJson("portfolio-sauvegarde.json", content)}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Sauvegarder une copie du contenu sur l'ordinateur"
          >
            <Download className="h-3.5 w-3.5" />{" "}
            <span className="hidden md:inline">Sauvegarder</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Restaurer un fichier de sauvegarde"
          >
            <Upload className="h-3.5 w-3.5" />{" "}
            <span className="hidden md:inline">Restaurer</span>
          </button>

          <span className="mx-1 hidden h-4 w-px bg-border sm:block" />

          <button
            type="button"
            disabled={saving}
            onClick={cancelEditing}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 transition-colors hover:bg-muted disabled:opacity-50"
          >
            <Eraser className="h-3.5 w-3.5" /> Annuler
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 font-medium text-primary-foreground transition-opacity",
              saving ? "opacity-70" : "hover:opacity-90",
            )}
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            {saving ? "Enregistrement" : "Enregistrer"}
          </button>
        </div>
      </div>

      {(status || error) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4">
          <p
            role={error ? "alert" : "status"}
            aria-live={error ? "assertive" : "polite"}
            className={cn(
              "rounded-full px-4 py-2 text-xs shadow-md",
              error
                ? "bg-destructive text-destructive-foreground"
                : "bg-primary text-primary-foreground",
            )}
          >
            {error || status}
          </p>
        </div>
      )}
    </>
  );
}
