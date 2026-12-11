import { useState } from "react";
import type { SpecialtyField } from "@/lib/provider-specialties";
import { prepareImage } from "@/lib/prepare-provider-image";
import { inspirationImages } from "@/lib/inspiration-media";
import {
  parseModuleItems,
  safeModuleUrl,
  type ModuleConfig,
  type ModuleItem,
} from "@/lib/provider-modules";

type Props = {
  config: ModuleConfig;
  raw: string;
  editing?: boolean;
  onChange?: (value: string) => void;
  origin?: string;
  title?: string;
  description?: string;
  onTitleChange?: (value: string) => void;
  onDescriptionChange?: (value: string) => void;
  specialtyFields?: SpecialtyField[];
};
export function ProviderModule({
  config,
  raw,
  editing = false,
  onChange,
  origin = "",
  title,
  description,
  onTitleChange,
  onDescriptionChange,
  specialtyFields = [],
}: Props) {
  const [uploadError, setUploadError] = useState("");
  const items = parseModuleItems(raw, config.items);
  const update = (next: ModuleItem[]) => {
    const value = JSON.stringify(next);
    if (value.length > 4_500_000) {
      setUploadError(
        "La galerie est trop volumineuse pour le projet local. Retirez ou réduisez des images avant d’en ajouter.",
      );
      return;
    }
    setUploadError("");
    onChange?.(value);
  };
  const change = (
    index: number,
    key: Exclude<keyof ModuleItem, "details">,
    value: string,
  ) =>
    update(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  const changeDetail = (index: number, key: string, value: string) =>
    update(
      items.map((item, i) =>
        i === index
          ? { ...item, details: { ...item.details, [key]: value } }
          : item,
      ),
    );
  const visual = config.kind === "galerie" || config.kind === "catalogue";
  return (
    <div className={`provider-module provider-module--${config.kind}`}>
      <p className="caterer-kicker">
        À DÉCOUVRIR / {config.kind.toLocaleUpperCase("fr-FR")}
      </p>
      {editing && onTitleChange ? (
        <label className="provider-module__heading-edit">
          Titre de la section
          <input
            aria-label="Titre de la section"
            maxLength={160}
            value={title ?? config.title}
            onChange={(e) => onTitleChange(e.target.value)}
          />
        </label>
      ) : (
        <h2 className="caterer-heading">{title ?? config.title}</h2>
      )}
      {editing && onDescriptionChange ? (
        <label className="provider-module__heading-edit">
          Présentation de la section
          <textarea
            aria-label="Présentation de la section"
            maxLength={1000}
            value={description ?? config.description}
            onChange={(e) => onDescriptionChange(e.target.value)}
          />
        </label>
      ) : (
        <p className="provider-module__intro">
          {description ?? config.description}
        </p>
      )}
      {uploadError && <p role="alert">{uploadError}</p>}
      <div className="provider-module__grid">
        {items.map((item, index) => {
          const safe = safeModuleUrl(item.media);
          const url =
            safe.startsWith("/") && origin ? `${origin}${safe}` : safe;
          return (
            <article className="provider-module__item" key={index}>
              {visual && url && (
                <img
                  src={url}
                  alt={item.alt || item.title || "Visuel de présentation"}
                  loading="lazy"
                />
              )}
              {editing ? (
                <div className="provider-module__fields">
                  <label>
                    Titre{" "}
                    <input
                      aria-label={`Titre ${index + 1}`}
                      maxLength={160}
                      value={item.title}
                      onChange={(e) => change(index, "title", e.target.value)}
                    />
                  </label>
                  <label>
                    Description{" "}
                    <textarea
                      aria-label={`Description ${index + 1}`}
                      maxLength={1000}
                      value={item.description}
                      onChange={(e) =>
                        change(index, "description", e.target.value)
                      }
                    />
                  </label>
                  {specialtyFields.length > 0 && (
                    <fieldset className="provider-module__specialties">
                      <legend>Détails publics propres au métier</legend>
                      {specialtyFields.map((field) => (
                        <label key={field.key}>
                          {field.label}
                          <input
                            aria-label={`${field.label} ${index + 1}`}
                            maxLength={500}
                            value={item.details?.[field.key] ?? ""}
                            placeholder={field.example}
                            onChange={(e) =>
                              changeDetail(index, field.key, e.target.value)
                            }
                          />
                        </label>
                      ))}
                    </fieldset>
                  )}
                  {(config.kind === "films" || config.kind === "playlist") && (
                    <>
                      <label>
                        Transcription ou description textuelle
                        <textarea
                          aria-label={`Transcription ${index + 1}`}
                          maxLength={4000}
                          value={item.transcript ?? ""}
                          onChange={(e) =>
                            change(index, "transcript", e.target.value)
                          }
                        />
                      </label>
                      {config.kind === "films" && (
                        <label>
                          Lien HTTPS vers les sous-titres WebVTT (.vtt)
                          <input
                            aria-label={`Sous-titres ${index + 1}`}
                            maxLength={2048}
                            value={item.captions ?? ""}
                            onChange={(e) =>
                              change(index, "captions", e.target.value)
                            }
                            placeholder="https://…/sous-titres.vtt"
                          />
                          {item.captions &&
                            (!safeModuleUrl(item.captions) ||
                              item.captions.trim().startsWith("data:") ||
                              !/\.vtt(?:[?#]|$)/i.test(item.captions)) && (
                              <span role="status">
                                Renseignez un lien HTTPS ou un chemin local vers
                                un fichier .vtt.
                              </span>
                            )}
                        </label>
                      )}
                    </>
                  )}
                  {config.kind !== "informations" && (
                    <>
                      <label>
                        {visual
                          ? "Image : chemin local ou URL HTTPS"
                          : "Lien HTTPS ou chemin local vers le média"}
                        <input
                          aria-label={`Média ${index + 1}`}
                          value={
                            item.media.startsWith("data:") ? "" : item.media
                          }
                          maxLength={2048}
                          onChange={(e) =>
                            change(index, "media", e.target.value)
                          }
                          placeholder="https://…"
                        />
                      </label>
                      {item.media && !safe && (
                        <p role="status">
                          Utilisez une URL HTTPS ou un chemin local valide.
                        </p>
                      )}
                      {visual && (
                        <>
                          <label>
                            Importer une image depuis votre appareil
                            <input
                              type="file"
                              aria-label={`Importer une image ${index + 1}`}
                              accept="image/jpeg,image/png,image/webp"
                              onChange={async (e) => {
                                const file = e.currentTarget.files?.[0];
                                e.currentTarget.value = "";
                                if (!file) return;
                                try {
                                  const value = await prepareImage(file);
                                  setUploadError("");
                                  change(index, "media", value);
                                } catch (err) {
                                  setUploadError(
                                    err instanceof Error
                                      ? err.message
                                      : "Image impossible à importer.",
                                  );
                                }
                              }}
                            />
                          </label>
                          <label>
                            Texte alternatif de l’image
                            <input
                              aria-label={`Texte alternatif ${index + 1}`}
                              maxLength={200}
                              value={item.alt ?? ""}
                              onChange={(e) =>
                                change(index, "alt", e.target.value)
                              }
                              placeholder="Décrivez l’image"
                            />
                          </label>
                        </>
                      )}
                      {visual && (
                        <label>
                          Ou choisir une image d’inspiration
                          <select
                            aria-label={`Bibliothèque ${index + 1}`}
                            value={
                              inspirationImages.some(
                                (image) => image.url === item.media,
                              )
                                ? item.media
                                : ""
                            }
                            onChange={(e) => {
                              if (e.target.value)
                                change(index, "media", e.target.value);
                            }}
                          >
                            <option value="">Choisir une image…</option>
                            {inspirationImages.map((image) => (
                              <option key={image.id} value={image.url}>
                                {image.title}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </>
                  )}
                  <div className="provider-module__order">
                    <button
                      type="button"
                      aria-label={`Monter l’élément ${index + 1}`}
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...items];
                        [next[index - 1], next[index]] = [
                          next[index]!,
                          next[index - 1]!,
                        ];
                        update(next);
                      }}
                    >
                      ↑ Monter
                    </button>
                    <button
                      type="button"
                      aria-label={`Descendre l’élément ${index + 1}`}
                      disabled={index === items.length - 1}
                      onClick={() => {
                        const next = [...items];
                        [next[index], next[index + 1]] = [
                          next[index + 1]!,
                          next[index]!,
                        ];
                        update(next);
                      }}
                    >
                      ↓ Descendre
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => update(items.filter((_, i) => i !== index))}
                  >
                    Retirer cet élément
                  </button>
                </div>
              ) : (
                <>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {specialtyFields.some(
                    (field) => item.details?.[field.key],
                  ) && (
                    <dl className="provider-module__details">
                      {specialtyFields
                        .filter((field) => item.details?.[field.key])
                        .map((field) => (
                          <div key={field.key}>
                            <dt>{field.label}</dt>
                            <dd>{item.details?.[field.key]}</dd>
                          </div>
                        ))}
                    </dl>
                  )}
                  {config.kind === "playlist" &&
                    url &&
                    /\.(mp3|m4a|ogg|wav)(?:[?#]|$)/i.test(url) && (
                      <audio
                        controls
                        preload="none"
                        src={url}
                        aria-label={`Écouter ${item.title}`}
                      />
                    )}
                  {config.kind === "films" &&
                    url &&
                    /\.(mp4|webm)(?:[?#]|$)/i.test(url) && (
                      <video
                        controls
                        preload="none"
                        src={url}
                        aria-label={`Regarder ${item.title}`}
                      >
                        {item.captions &&
                          /\.vtt(?:[?#]|$)/i.test(item.captions) &&
                          safeModuleUrl(item.captions) &&
                          !item.captions.startsWith("data:") && (
                            <track
                              kind="captions"
                              src={
                                item.captions.startsWith("/") && origin
                                  ? `${origin}${item.captions}`
                                  : item.captions
                              }
                              srcLang="fr"
                              label="Français"
                              default
                            />
                          )}
                      </video>
                    )}
                  {item.transcript &&
                    (config.kind === "films" || config.kind === "playlist") && (
                      <details className="provider-module__transcript">
                        <summary>Lire la transcription</summary>
                        <p>{item.transcript}</p>
                      </details>
                    )}
                  {!visual && url && config.kind !== "informations" && (
                    <a href={url} target="_blank" rel="noreferrer">
                      {config.kind === "playlist"
                        ? "Ouvrir l’audio ↗"
                        : "Ouvrir le film ↗"}
                    </a>
                  )}
                </>
              )}
            </article>
          );
        })}
      </div>
      {editing && (
        <>
          <button
            type="button"
            className="provider-module__add"
            disabled={items.length >= 24}
            onClick={() =>
              update([
                ...items,
                { title: "Nouvel élément", description: "", media: "" },
              ])
            }
          >
            + Ajouter un élément
          </button>
          <p className="provider-module__notice">
            Images importées, d’inspiration ou liens publics HTTPS. Les images
            importées occupent l’espace local du navigateur ; exportez une copie
            du projet. Vérifiez les droits avant diffusion. Les liens audio et
            vidéo ouvrent leur source ; aucun hébergement n’est fourni.
          </p>
        </>
      )}
    </div>
  );
}
