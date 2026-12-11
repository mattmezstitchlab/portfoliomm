import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ENVELOPE_STYLES,
  SEAL_STYLES,
  INVITATION_FONTS,
  INVITATION_PAPERS,
  INVITATION_DESIGNS,
  type WeddingInvitationAppearance,
  type WeddingCollectionStyle,
} from "@/lib/wedding-microsite";
import type { WeddingPlan } from "@/lib/wedding-timeline";

/** Entry to the local atelier. The envelope is not part of the exported site. */
export function WeddingEnvelope({
  plan,
  collectionStyle = "classique",
  invitationText,
  envelopeColor,
  appearance,
  onUpdatePlan,
  onUpdateInvitation,
  saveMessage,
  ready,
  collectionOffer,
  onApplyCollection,
  onDismissCollection,
  onContinue,
}: {
  plan: WeddingPlan;
  collectionStyle?: WeddingCollectionStyle;
  invitationText: string;
  envelopeColor: string;
  appearance: WeddingInvitationAppearance;
  onUpdatePlan: (patch: Partial<WeddingPlan>) => void;
  onUpdateInvitation: (patch: {
    invitationText?: string;
    envelopeColor?: string;
    invitationAppearance?: WeddingInvitationAppearance;
  }) => void;
  saveMessage: string;
  ready: boolean;
  collectionOffer?: string | null;
  onApplyCollection?: () => void;
  onDismissCollection?: () => void;
  onContinue: () => void;
}) {
  const [opened, setOpened] = useState(false);
  const [editing, setEditing] = useState(false);
  const cardHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (opened) cardHeading.current?.focus();
  }, [opened]);
  const date = plan.date
    ? new Intl.DateTimeFormat("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(`${plan.date}T12:00:00`))
    : "Date à préciser";
  const initials =
    plan.coupleNames
      .split(/\s*(?:&|et)\s*/i)
      .map((part) => part.trim().charAt(0).toLocaleUpperCase("fr-FR"))
      .filter(Boolean)
      .slice(0, 2)
      .join(" & ") || "♡";
  const seal =
    appearance.sealStyle === "initiales"
      ? initials
      : appearance.sealStyle === "botanique"
        ? "❧"
        : "♡";
  const changeAppearance = <K extends keyof WeddingInvitationAppearance>(
    key: K,
    value: WeddingInvitationAppearance[K],
  ) =>
    onUpdateInvitation({
      invitationAppearance: { ...appearance, [key]: value },
    });
  return (
    <main
      className={`wedding-opening collection-${collectionStyle} ${opened ? "is-open" : ""} envelope-${appearance.envelopeStyle} seal-${appearance.sealStyle} font-${appearance.fontStyle} paper-${appearance.paperStyle} design-${appearance.designStyle}`}
      style={{ "--envelope-color": envelopeColor } as CSSProperties}
    >
      <div className="wedding-opening__inner">
        {collectionOffer && (
          <aside
            className="wedding-collection-offer"
            aria-label="Appliquer la collection"
          >
            <div>
              <strong>Collection {collectionOffer}</strong>
              <p>
                Appliquer son harmonie à l’enveloppe, au faire-part et aux
                couleurs du mini-site ? Vos textes, images et notes restent
                inchangés ; vos choix de style actuels seront remplacés.
              </p>
            </div>
            <div className="wedding-collection-offer__actions">
              <button
                type="button"
                disabled={!ready}
                onClick={onApplyCollection}
              >
                Appliquer ce style
              </button>
              <button type="button" onClick={onDismissCollection}>
                Conserver mon style
              </button>
            </div>
          </aside>
        )}

        {!opened ? (
          <>
            <div className="wedding-opening__intro">
              <p>UNE INVITATION POUR VOUS</p>
              <h1>Une belle histoire commence ici.</h1>
              <span>Touchez l’enveloppe pour l’ouvrir</span>
            </div>
            <button
              type="button"
              className="wedding-envelope"
              onClick={() => {
                setOpened(true);
                setEditing(false);
              }}
              aria-label="Ouvrir l’enveloppe"
            >
              <span className="wedding-envelope__back" aria-hidden="true" />
              <span className="wedding-envelope__flap" aria-hidden="true" />
              <span className="wedding-envelope__fold" aria-hidden="true" />
              <span className="wedding-envelope__seal" aria-hidden="true">
                {seal}
              </span>
            </button>
            <button
              type="button"
              className="wedding-opening__edit"
              aria-expanded={editing}
              onClick={() => setEditing(!editing)}
            >
              {editing
                ? "Terminer la personnalisation"
                : "Personnaliser l’enveloppe"}
            </button>
            {editing && (
              <fieldset className="wedding-opening__controls" disabled={!ready}>
                <legend>Votre enveloppe</legend>
                <label>
                  Prénoms des mariés
                  <input
                    value={plan.coupleNames}
                    maxLength={120}
                    onChange={(event) =>
                      onUpdatePlan({ coupleNames: event.target.value })
                    }
                  />
                </label>
                <label>
                  Couleur de l’enveloppe
                  <input
                    type="color"
                    value={envelopeColor}
                    onChange={(event) =>
                      onUpdateInvitation({ envelopeColor: event.target.value })
                    }
                  />
                </label>
                <AppearanceSelect
                  label="Style de l’enveloppe"
                  value={appearance.envelopeStyle}
                  options={ENVELOPE_STYLES}
                  onChange={(value) => changeAppearance("envelopeStyle", value)}
                />
                <AppearanceSelect
                  label="Cachet"
                  value={appearance.sealStyle}
                  options={SEAL_STYLES}
                  onChange={(value) => changeAppearance("sealStyle", value)}
                />
                <AppearanceSelect
                  label="Typographie"
                  value={appearance.fontStyle}
                  options={INVITATION_FONTS}
                  onChange={(value) => changeAppearance("fontStyle", value)}
                />
                <p>Le cachet à initiales reprend vos prénoms.</p>
              </fieldset>
            )}
          </>
        ) : (
          <>
            <div className="wedding-reveal">
              <article className="wedding-card">
                <div className="wedding-card__border">
                  <p className="wedding-card__eyebrow">
                    ENSEMBLE, NOUS VOUS INVITONS
                  </p>
                  <span className="wedding-card__ornament" aria-hidden="true">
                    ✳ &nbsp; ❧ &nbsp; ✳
                  </span>
                  <h1 ref={cardHeading} tabIndex={-1}>
                    {editing ? (
                      <input
                        aria-label="Prénoms sur le faire-part"
                        maxLength={120}
                        value={plan.coupleNames}
                        onChange={(event) =>
                          onUpdatePlan({ coupleNames: event.target.value })
                        }
                      />
                    ) : (
                      plan.coupleNames || "Votre mariage"
                    )}
                  </h1>
                  {editing ? (
                    <label className="wedding-card__edit-label">
                      Votre texte
                      <textarea
                        aria-label="Texte du faire-part"
                        maxLength={1000}
                        rows={4}
                        value={invitationText}
                        onChange={(event) =>
                          onUpdateInvitation({
                            invitationText: event.target.value,
                          })
                        }
                      />
                    </label>
                  ) : (
                    <p className="wedding-card__message">
                      {invitationText ||
                        "Nous avons la joie de vous inviter à célébrer notre mariage."}
                    </p>
                  )}
                  <span className="wedding-card__divider" aria-hidden="true">
                    ───────── &nbsp; ◇ &nbsp; ─────────
                  </span>
                  {editing ? (
                    <div className="wedding-card__fields">
                      <label>
                        Date
                        <input
                          type="date"
                          value={plan.date}
                          onChange={(event) =>
                            onUpdatePlan({ date: event.target.value })
                          }
                        />
                      </label>
                      <label>
                        Heure
                        <input
                          type="time"
                          value={plan.ceremonyTime}
                          onChange={(event) =>
                            onUpdatePlan({ ceremonyTime: event.target.value })
                          }
                        />
                      </label>
                      <label>
                        Lieu
                        <input
                          type="text"
                          maxLength={160}
                          value={plan.venue}
                          onChange={(event) =>
                            onUpdatePlan({ venue: event.target.value })
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <p className="wedding-card__date">{date}</p>
                      <p className="wedding-card__detail">
                        {plan.ceremonyTime || "Heure à préciser"}
                      </p>
                      <p className="wedding-card__venue">
                        {plan.venue || "Lieu à préciser"}
                      </p>
                    </>
                  )}
                  <p className="wedding-card__closing">
                    Une journée à partager, des souvenirs à inventer.
                  </p>
                </div>
              </article>
              <div className="wedding-reveal__pocket" aria-hidden="true">
                <span>{seal}</span>
              </div>
            </div>
            {editing && (
              <fieldset className="wedding-opening__controls" disabled={!ready}>
                <legend>Style du faire-part</legend>
                <AppearanceSelect
                  label="Papier"
                  value={appearance.paperStyle}
                  options={INVITATION_PAPERS}
                  onChange={(value) => changeAppearance("paperStyle", value)}
                />
                <AppearanceSelect
                  label="Design"
                  value={appearance.designStyle}
                  options={INVITATION_DESIGNS}
                  onChange={(value) => changeAppearance("designStyle", value)}
                />
                <AppearanceSelect
                  label="Typographie du faire-part"
                  value={appearance.fontStyle}
                  options={INVITATION_FONTS}
                  onChange={(value) => changeAppearance("fontStyle", value)}
                />
              </fieldset>
            )}
            <div className="wedding-opening__actions">
              <button
                type="button"
                className="wedding-opening__edit"
                aria-pressed={editing}
                disabled={!ready}
                onClick={() => setEditing(!editing)}
              >
                {editing
                  ? "Terminer les modifications"
                  : "Modifier le faire-part"}
              </button>
              <button
                type="button"
                className="wedding-opening__continue"
                onClick={onContinue}
              >
                Découvrir notre mini-site <span aria-hidden="true">↗</span>
              </button>
            </div>
            <button
              type="button"
              className="wedding-opening__back"
              onClick={() => {
                setEditing(false);
                setOpened(false);
              }}
            >
              ← Revenir à l’enveloppe
            </button>
          </>
        )}
        {saveMessage && (
          <p className="wedding-opening__status" role="alert">
            {saveMessage}
          </p>
        )}
        {!saveMessage && (
          <p className="wedding-opening__status">
            {ready
              ? "Modifications enregistrées sur cet appareil uniquement."
              : "Chargement du brouillon…"}
          </p>
        )}
      </div>
    </main>
  );
}

function AppearanceSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <label>
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {Object.entries(options).map(([id, title]) => (
          <option key={id} value={id}>
            {String(title)}
          </option>
        ))}
      </select>
    </label>
  );
}
