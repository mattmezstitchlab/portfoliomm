import { useEffect, useId, useState } from "react";
import { formatBytes, isUsableImage, uploadPortfolioImage } from "@/lib/images";
import { safeFrameUrl } from "@/lib/website-frame";
import { cn } from "@/lib/utils";

/**
 * Sélecteur d'image accessible : import compressé (bucket partagé ou repli
 * explicite dans le contenu) ou URL, avec aperçu et possibilité de retrait.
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
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [notice, setNotice] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [linkValue, setLinkValue] = useState(
    value.startsWith("data:") ? "" : value,
  );

  useEffect(() => {
    setLinkValue(value.startsWith("data:") ? "" : value);
  }, [value]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    setWarning("");
    setNotice("");
    try {
      const result = await uploadPortfolioImage(file);
      onChange(result.value);
      setLinkValue("");
      setNotice(
        `Optimisée : ${formatBytes(result.originalBytes)} → ${formatBytes(result.optimizedBytes)}${
          result.storage === "cloud" ? " · média partagé" : " · copie intégrée"
        }`,
      );
      setWarning(result.warning ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Import impossible");
    } finally {
      setBusy(false);
    }
  };

  const commitLink = () => {
    const trimmed = linkValue.trim();
    if (!trimmed) {
      onChange("");
      setError("");
      return;
    }
    if (trimmed.startsWith("data:image/") || trimmed.startsWith("/")) {
      onChange(trimmed);
      setError("");
      return;
    }
    const normalized = safeFrameUrl(trimmed);
    if (!normalized) {
      setError("Saisissez une URL d’image http:// ou https:// valide.");
      return;
    }
    onChange(normalized);
    setLinkValue(normalized);
    setError("");
  };

  const previewable =
    isUsableImage(value) &&
    (value.startsWith("data:image/") ||
      value.startsWith("/") ||
      Boolean(safeFrameUrl(value)));

  return (
    <div
      className={cn(
        "rounded border border-dashed border-ring/70 bg-background/60 p-2",
        className,
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
          {label}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <label
            htmlFor={inputId}
            className={cn(
              "cursor-pointer underline decoration-dotted underline-offset-2 hover:text-foreground",
              busy && "pointer-events-none opacity-50",
            )}
          >
            {busy ? "Traitement…" : "Téléverser"}
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              void onFile(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => {
              setShowLink((current) => !current);
              setError("");
            }}
            aria-expanded={showLink}
            className="underline decoration-dotted underline-offset-2 hover:text-foreground"
          >
            {showLink ? "Masquer le lien" : "Lien"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setLinkValue("");
                setWarning("");
                setNotice("");
              }}
              className="text-destructive underline decoration-dotted underline-offset-2"
            >
              Retirer
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {previewable ? (
          <img
            src={value}
            alt=""
            className="h-16 w-16 shrink-0 bg-muted object-cover"
          />
        ) : (
          <div className="grid h-16 w-16 shrink-0 place-items-center bg-muted text-[10px] text-muted-foreground">
            {value ? "lien invalide" : "vide"}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {showLink ? (
            <label className="block">
              <span className="sr-only">URL de {label.toLowerCase()}</span>
              <input
                type="url"
                value={linkValue}
                placeholder="https://exemple.com/image.jpg"
                onChange={(event) => setLinkValue(event.target.value)}
                onBlur={commitLink}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitLink();
                  }
                }}
                className="w-full border-b border-dashed border-ring/70 bg-transparent py-1 text-xs outline-hidden focus:border-foreground"
              />
            </label>
          ) : (
            <p className="truncate py-1 text-xs text-muted-foreground">
              {value.startsWith("data:")
                ? "Image optimisée intégrée au portfolio"
                : value || "Aucune image sélectionnée"}
            </p>
          )}
          {notice && (
            <p className="text-[11px] text-muted-foreground">{notice}</p>
          )}
          {warning && (
            <p role="status" className="text-[11px] text-amber-800">
              {warning}
            </p>
          )}
          {error && (
            <p role="alert" className="text-[11px] text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
