import { createFileRoute, notFound } from "@tanstack/react-router";
import { WEDDING_COLLECTIONS } from "@/lib/wedding-collection-content";
import { buildWeddingCollectionPreview } from "@/lib/wedding-collection-preview";
import { isWeddingCollectionId } from "@/lib/wedding-collections";

export const Route = createFileRoute("/collections/$collection")({
  loader: ({ params }) => {
    if (!isWeddingCollectionId(params.collection)) throw notFound();
    return { id: params.collection };
  },
  component: CollectionPage,
});
function CollectionPage() {
  const { id } = Route.useLoaderData();
  const item = WEDDING_COLLECTIONS.find((collection) => collection.id === id)!;
  return (
    <main className="collection-page">
      <div className="collection-page__top">
        <a href="/#collections-mariage" className="collection-page__back">
          ← Toutes les collections
        </a>
        <span>COLLECTION {item.number} / AIME WEDDING</span>
      </div>
      <section className="collection-page__hero">
        <div className="collection-page__intro">
          <p className="collection-page__eyebrow">{item.label}</p>
          <h1>{item.name}</h1>
          <p className="collection-page__description">{item.description}</p>
          <p className="collection-page__service">
            Nous imaginons et mettons en place votre invitation et votre
            mini-site avec vous, selon vos envies.
          </p>
          <div className="collection-page__actions">
            <a
              className="collection-page__primary"
              href={`/?demande=${encodeURIComponent(`Collection ${item.name}`)}#travaux`}
            >
              Parler de cette collection ↗
            </a>
            <a
              href={`/mariage?collection=${id}`}
              className="collection-page__secondary"
            >
              Explorer l’atelier
            </a>
          </div>
        </div>
        <img
          src={item.image}
          alt={item.alt}
          className="collection-page__hero-image"
        />
      </section>
      <section className="collection-page__details">
        <div>
          <p className="collection-page__eyebrow">01 / L’UNIVERS</p>
          <h2>
            L’esprit
            <br />
            de la collection.
          </h2>
        </div>
        <div>
          <p>{item.detail}</p>
          <p>
            Ces visuels sont des pistes d’inspiration ; les textes, images et
            détails sont adaptés à votre histoire.
          </p>
          <div
            className="collection-page__palette"
            aria-label="Palette d’inspiration"
          >
            {item.palette.map((color) => (
              <span key={color} style={{ backgroundColor: color }} />
            ))}
          </div>
        </div>
      </section>
      <figure className="collection-page__detail-image">
        <img
          src={item.image.replace(".jpg", "-detail.jpg")}
          alt={`Faire-part d’inspiration ${item.name}`}
          loading="lazy"
        />
        <figcaption>
          Inspiration pour le faire-part · visuel de concept
        </figcaption>
      </figure>
      <section className="collection-page__example">
        <div className="collection-page__example-heading">
          <div>
            <p className="collection-page__eyebrow">02 / EXEMPLE FICTIF</p>
            <h2>
              Un aperçu
              <br />
              du mini-site.
            </h2>
          </div>
          <p>
            Explorez un exemple de mise en page. Les informations sont fictives
            et le RSVP est désactivé ; votre création sera personnalisée pour
            vous.
          </p>
        </div>
        <iframe
          title={`Aperçu du mini-site ${item.name}`}
          srcDoc={buildWeddingCollectionPreview(id)}
          sandbox=""
          loading="lazy"
        />
        <p className="collection-page__caption">
          Certaines images et sections sont communes aux exemples.
        </p>
      </section>
      <section className="collection-page__end">
        <p className="collection-page__eyebrow">IMAGINONS LA SUITE</p>
        <h2>
          Votre histoire,
          <br />à votre façon.
        </h2>
        <p>
          Une idée, une envie particulière ? Parlons ensemble de votre projet.
        </p>
        <a
          className="collection-page__primary"
          href={`/?demande=${encodeURIComponent(`Collection ${item.name}`)}#travaux`}
        >
          Parler de votre projet ↗
        </a>
      </section>
    </main>
  );
}
