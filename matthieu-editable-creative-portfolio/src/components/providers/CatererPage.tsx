import { ProviderModule } from "./ProviderModule";
import { PROVIDER_SPECIALTIES } from "@/lib/provider-specialties";
import { PROVIDER_MODULES } from "@/lib/provider-modules";
import type { ReactNode } from "react";
import { ImagePlus, Images } from "lucide-react";
import { PROVIDER_PRESETS, type ProviderId } from "@/lib/provider-presets";
import { safeProfileImage, type CatererProfile } from "@/lib/caterer-profile";

type Props = {
  profile: CatererProfile;
  editing?: boolean;
  onChange?: (key: keyof CatererProfile, value: string) => void;
  onImageLibrary?: (
    key: "backgroundImage" | "featureImage" | "detailImage",
  ) => void;
  onImageFile?: (
    key: "backgroundImage" | "featureImage" | "detailImage",
    file: File,
  ) => void;
  profession?: ProviderId;
  headerActions?: ReactNode;
  mediaOrigin?: string;
};
export function CatererPage({
  profile,
  editing = false,
  onChange,
  onImageFile,
  onImageLibrary,
  profession = "traiteur",
  headerActions,
  mediaOrigin,
}: Props) {
  const preset = PROVIDER_PRESETS[profession];
  const field = (
    key: keyof CatererProfile,
    label: string,
    multiline = false,
  ) =>
    editing ? (
      <label>
        <span className="caterer-edit-label">{label}</span>
        {multiline || key === "name" ? (
          <textarea
            className="caterer-edit-field"
            aria-label={label}
            rows={key === "name" ? 2 : 3}
            maxLength={key === "name" ? 200 : 4000}
            value={profile[key]}
            onChange={(e) => onChange?.(key, e.target.value)}
          />
        ) : (
          <input
            className="caterer-edit-field"
            aria-label={label}
            maxLength={200}
            value={profile[key]}
            onChange={(e) => onChange?.(key, e.target.value)}
          />
        )}
      </label>
    ) : (
      profile[key]
    );
  const privateNotes = (
    key:
      "privateServices" | "privateMenu" | "privateProjects" | "modulePrivate",
    label: string,
    hint: string,
  ) =>
    editing && (
      <details className="caterer-private">
        <summary>+ Organisation privée · {label}</summary>
        <p>
          {hint} Visible uniquement dans cet atelier, non inclus dans le HTML
          public.
        </p>
        <label>
          Notes privées — {label}
          <textarea
            className="caterer-edit-field"
            maxLength={4000}
            value={profile[key]}
            onChange={(e) => onChange?.(key, e.target.value)}
          />
        </label>
      </details>
    );
  const bg = safeProfileImage(profile.backgroundImage);
  const upload = (
    key: "backgroundImage" | "featureImage" | "detailImage",
    label: string,
  ) =>
    editing && (
      <div className="provider-image-choices">
        <label className="provider-image-button">
          <ImagePlus size={16} aria-hidden="true" />
          <span>{label}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onImageFile?.(key, file);
            }}
          />
        </label>
        <button
          type="button"
          className="provider-image-button"
          onClick={() => onImageLibrary?.(key)}
        >
          <Images size={16} aria-hidden="true" />
          <span>Choisir dans la bibliothèque</span>
        </button>
      </div>
    );
  const image = (
    key: "featureImage" | "detailImage",
    className: string,
    altKey: "featureAlt" | "detailAlt",
  ) => (
    <div className="provider-image-wrap">
      {safeProfileImage(profile[key]) ? (
        <img
          src={safeProfileImage(profile[key])}
          className={className}
          alt={profile[altKey]}
        />
      ) : (
        <div className={className} role="img" aria-label="Image à renseigner" />
      )}
      {upload(
        key,
        key === "featureImage"
          ? "Changer l’image principale"
          : "Changer l’image des réalisations",
      )}
      {editing && (
        <details className="provider-alt">
          <summary>Description de l’image</summary>
          <label>
            Pour les personnes qui ne voient pas l’image
            <input
              aria-label={
                key === "featureImage"
                  ? "Description de l’image principale"
                  : "Description de l’image des réalisations"
              }
              value={profile[altKey]}
              maxLength={200}
              onChange={(e) => onChange?.(altKey, e.target.value)}
            />
          </label>
        </details>
      )}
    </div>
  );
  const email =
    profile.contact.trim().toLowerCase() !== "bonjour@example.fr" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.contact.trim())
      ? profile.contact.trim()
      : "";
  return (
    <div
      className="caterer-site"
      style={
        bg
          ? { backgroundImage: `url("${bg.replace(/"/g, "%22")}")` }
          : undefined
      }
    >
      <main className="caterer-page">
        <header className="caterer-header">
          <a className="caterer-mark" href="#haut">
            {profile.name || "Votre nom"}
          </a>
          <nav className="caterer-nav" aria-label="Navigation du profil">
            <a href="#approche">À propos</a>
            <a href="#prestations">Prestations</a>
            <a href="#realisations">Réalisations</a>
            <a href="#contact">Contact ↗</a>
          </nav>
          {headerActions}
        </header>
        {editing && (
          <div className="provider-background-control">
            {upload("backgroundImage", "Changer l’image de fond")}
          </div>
        )}
        <section id="haut" className="caterer-hero">
          <p className="caterer-kicker">
            {field("location", "Métier et zone géographique")}
          </p>
          <h1 className="caterer-title">
            {field("name", "Nom professionnel")}
          </h1>
          <p className="caterer-intro">
            {field("introduction", "Phrase de présentation", true)}
          </p>
        </section>
        {image("featureImage", "caterer-feature", "featureAlt")}
        <section id="approche" className="caterer-section">
          <p className="caterer-kicker">01 / NOTRE APPROCHE</p>
          <div className="caterer-split">
            <h2 className="caterer-heading">{field("tagline", "Accroche")}</h2>
            <p className="caterer-copy">
              {field("approach", "Présentation", true)}
            </p>
          </div>
        </section>
        <section id="prestations" className="caterer-section">
          <p className="caterer-kicker">02 / CE QUE NOUS FAISONS</p>
          <h2 className="caterer-heading">Les prestations.</h2>
          <div className="caterer-split">
            <div className="caterer-list">
              {field("services", "Prestations proposées", true)}
            </div>
            <p className="caterer-copy">
              {field(
                "menu",
                profession === "traiteur"
                  ? "Présentation des menus"
                  : "Présentation des prestations",
                true,
              )}
            </p>
          </div>
          {privateNotes(
            "privateServices",
            "Prestations",
            "Matériel, équipe, horaires et organisation de la prestation.",
          )}
          {privateNotes("privateMenu", preset.privateLabel, preset.privateHint)}
        </section>
        <section id="realisations" className="caterer-section">
          <p className="caterer-kicker">03 / NOS RÉALISATIONS</p>
          <h2 className="caterer-heading">Moments choisis.</h2>
          <div className="caterer-split">
            {image("detailImage", "caterer-project-image", "detailAlt")}
            <p className="caterer-copy">
              {field("projects", "Texte des réalisations", true)}
            </p>
          </div>
          {privateNotes(
            "privateProjects",
            "Réalisations",
            "Repérages, accès, livraisons et suivi des événements.",
          )}
        </section>
        <section
          id="module-metier"
          aria-label={`Module ${PROVIDER_MODULES[profession].title}`}
        >
          <ProviderModule
            config={PROVIDER_MODULES[profession]}
            specialtyFields={PROVIDER_SPECIALTIES[profession]}
            raw={profile.moduleItems}
            editing={editing}
            onChange={(value) => onChange?.("moduleItems", value)}
            origin={mediaOrigin ?? ""}
            title={
              editing
                ? profile.moduleTitle
                : profile.moduleTitle || PROVIDER_MODULES[profession].title
            }
            description={
              editing
                ? profile.moduleDescription
                : profile.moduleDescription ||
                  PROVIDER_MODULES[profession].description
            }
            onTitleChange={(value) => onChange?.("moduleTitle", value)}
            onDescriptionChange={(value) =>
              onChange?.("moduleDescription", value)
            }
          />
          {privateNotes(
            "modulePrivate",
            `${PROVIDER_MODULES[profession].privateLabel} · module`,
            PROVIDER_MODULES[profession].privateHint,
          )}
        </section>
        <section id="contact" className="caterer-section">
          <p className="caterer-kicker">04 / PARLONS DE VOUS</p>
          <h2 className="caterer-heading">Imaginons la suite.</h2>
          <p className="caterer-copy">
            Un mariage, une idée, un projet ? Imaginons ensemble la suite.
          </p>
          {editing ? (
            <div className="caterer-copy">
              {field("contact", "E-mail de contact")}
              {profile.contact.trim().toLowerCase() ===
                "bonjour@example.fr" && (
                <p role="status">
                  Adresse d’exemple non utilisable : renseignez votre véritable
                  adresse avant diffusion.
                </p>
              )}
            </div>
          ) : email ? (
            <a
              className="caterer-contact"
              href={`mailto:${encodeURIComponent(email)}`}
            >
              Nous écrire ↗
            </a>
          ) : (
            <p>Contact à renseigner.</p>
          )}
        </section>
        <footer className="caterer-footer">
          <span>{profile.name || "Votre nom"}</span>
          <a href="#haut">Retour en haut ↑</a>
        </footer>
      </main>
    </div>
  );
}
