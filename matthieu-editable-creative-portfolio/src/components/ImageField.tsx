import { useState } from "react";
import { fileToImageDataUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Sélecteur d'image pour le mode édition : téléversement depuis l'ordinateur
 * (compressé automatiquement) ou collage d'un lien. Affiche une vignette de
 * contrôle pour vérifier que l'image est la bonne.
 */
export function ImageField({
  value,
  onChange,
  label = "Image",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showLink, setShowLink] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await fileToImageDataUrl(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import impossible");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={cn(
        "rounded border border-dashed border-ring/70 bg-background/60 p-2",
        className,
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
          {label}
        </span>
        <div className="flex items-center gap-3 text-[11px]">
          <label className="cursor-pointer underline decoration-dotted underline-offset-2 hover:text-foreground">
            {busy ? "Traitement…" : "Téléverser"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowLink((s) => !s)}
            className="underline decoration-dotted underline-offset-2 hover:text-foreground"
          >
            {showLink ? "Masquer le lien" : "Lien"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-destructive underline decoration-dotted underline-offset-2"
            >
              Retirer
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {value ? (
          <img
            src={value}
            alt=""
            className="h-16 w-16 shrink-0 bg-muted object-cover"
          />
        ) : (
          <div className="grid h-16 w-16 shrink-0 place-items-center bg-muted text-[10px] text-muted-foreground">
            vide
          </div>
        )}
        <div className="min-w-0 flex-1">
          {showLink ? (
            <input
              value={value.startsWith("data:") ? "" : value}
              placeholder="https://exemple.com/image.jpg"
              onChange={(e) => onChange(e.target.value)}
              className="w-full border-b border-dashed border-ring/70 bg-transparent py-1 text-xs outline-hidden focus:border-foreground"
            />
          ) : (
            <p className="truncate py-1 text-xs text-muted-foreground">
              {value.startsWith("data:")
                ? "Image téléversée depuis l'ordinateur"
                : value || "Aucune image sélectionnée"}
            </p>
          )}
          {error && <p className="text-[11px] text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
