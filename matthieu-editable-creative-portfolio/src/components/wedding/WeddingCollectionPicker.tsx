import { buildWeddingCollectionPreview } from "@/lib/wedding-collection-preview";
import {
  WEDDING_COLLECTION_PRESETS,
  type WeddingCollectionId,
} from "@/lib/wedding-collections";

const collectionIds = [
  "mediterranee",
  "jardin",
  "contemporain",
  "minimaliste",
] as const;
const labels: Record<WeddingCollectionId, string> = {
  mediterranee: "Solaire & intemporel",
  jardin: "Poétique & végétal",
  contemporain: "Graphique & vivant",
  minimaliste: "Neutre & éditorial",
};

export function WeddingCollectionPicker({
  selected,
  onSelect,
  onApply,
  onResume,
  hasSaved,
  ready,
  error,
}: {
  selected: WeddingCollectionId | null;
  onSelect: (id: WeddingCollectionId) => void;
  onApply: () => void;
  onResume: () => void;
  hasSaved: boolean;
  ready: boolean;
  error: string;
}) {
  return (
    <main className="mx-auto min-h-screen max-w-[1500px] px-6 pb-24 font-sans text-foreground md:px-16">
      <section aria-labelledby="picker-heading" className="py-12 md:py-20">
        <p className="text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">
          Atelier mariage · Étape 1
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <h1
            id="picker-heading"
            className="max-w-3xl text-4xl font-medium leading-[1.02] tracking-[-.05em] md:text-6xl"
          >
            Choisissez l’univers
            <br />
            de votre histoire.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Découvrez les collections, puis personnalisez votre enveloppe, votre
            faire-part et votre mini-site. Vous pourrez changer de style plus
            tard.
          </p>
        </div>
        {hasSaved && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-5">
            <div>
              <h2 className="text-sm font-semibold">
                Un projet est déjà enregistré dans ce navigateur.
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Reprenez-le tel quel ou choisissez une autre collection : vos
                contenus et notes seront conservés.
              </p>
            </div>
            <button
              type="button"
              onClick={onResume}
              disabled={!ready}
              className="rounded-full border border-foreground px-5 py-3 text-xs font-medium hover:bg-muted disabled:opacity-50"
            >
              Reprendre mon projet
            </button>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            {error}
          </p>
        )}
        <div
          className="wedding-card-grid wedding-card-grid--collections mt-10"
          aria-label="Collections disponibles"
        >
          {collectionIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-pressed={selected === id}
              aria-label={`Voir la collection ${WEDDING_COLLECTION_PRESETS[id].name}`}
              className="wedding-project-card text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <div className="wedding-project-card__image bg-muted">
                <img
                  className="wedding-project-card__photo"
                  src={`/collections-mariage/${id}.jpg`}
                  alt=""
                />
              </div>
              <div className="wedding-project-card__caption">
                <div>
                  <h2 className="font-medium">
                    {WEDDING_COLLECTION_PRESETS[id].name}
                  </h2>
                  <p className="mt-1 text-muted-foreground">{labels[id]}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {selected === id ? "Sélectionnée" : "Découvrir ↗"}
                </span>
              </div>
            </button>
          ))}
        </div>
        {selected && (
          <section
            aria-labelledby="selected-collection"
            className="mt-12 border-t border-border pt-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[.16em] text-muted-foreground">
                  Votre sélection
                </p>
                <h2
                  id="selected-collection"
                  className="mt-2 text-3xl font-medium tracking-tight"
                >
                  {WEDDING_COLLECTION_PRESETS[selected].name}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Cet exemple présente le mini-site invité. Faites défiler
                  l’aperçu pour découvrir les sections ; les informations sont
                  fictives et le RSVP est désactivé.
                </p>
              </div>
              <button
                type="button"
                onClick={onApply}
                disabled={!ready}
                className="rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background hover:opacity-80 disabled:opacity-50"
              >
                {hasSaved
                  ? "Appliquer cette collection à mon projet"
                  : "Choisir cette collection"}{" "}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            {hasSaved && (
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                En confirmant, les styles actuels de l’enveloppe, du faire-part
                et du mini-site seront remplacés. Vos textes, photos, programme
                et notes restent inchangés.
              </p>
            )}
            <div className="mt-6 overflow-hidden rounded-lg border border-border">
              <div className="border-b px-4 py-3 text-xs text-muted-foreground">
                Aperçu du mini-site · Faites défiler dans le cadre ↓
              </div>
              <iframe
                title={`Aperçu du mini-site ${WEDDING_COLLECTION_PRESETS[selected].name}`}
                srcDoc={buildWeddingCollectionPreview(selected)}
                sandbox=""
                loading="lazy"
                className="block h-[560px] w-full border-0 bg-white"
              />
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
