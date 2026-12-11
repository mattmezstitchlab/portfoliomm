import { WEDDING_COLLECTIONS } from "@/lib/wedding-collection-content";

export function WeddingCollections() {
  return (
    <section
      id="collections-mariage"
      aria-labelledby="collections-heading"
      className="border-b border-border pb-16 pt-12 md:pb-24 md:pt-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">
            Une nouvelle histoire · Mariage
          </p>
          <h2
            id="collections-heading"
            className="max-w-3xl text-5xl font-medium leading-[.95] tracking-[-.055em] md:text-7xl"
          >
            Un univers pour
            <br />
            <span className="text-muted-foreground">chaque histoire.</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Découvrez quatre univers pour votre faire-part et votre mini-site.
          Nous les adaptons et les mettons en place pour raconter votre
          histoire.
        </p>
      </div>
      <div className="wedding-card-grid wedding-card-grid--collections">
        {WEDDING_COLLECTIONS.map((collection) => (
          <a
            key={collection.id}
            href={`/collections/${collection.id}`}
            aria-label={`Découvrir la collection ${collection.name}`}
            className="wedding-project-card group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <div
              className="wedding-project-card__image"
              style={{ backgroundColor: collection.tone }}
            >
              <img
                src={collection.image}
                alt=""
                className="wedding-project-card__photo"
                loading="eager"
              />
            </div>
            <div className="wedding-project-card__caption">
              <div>
                <h3 className="text-xl font-medium tracking-tight">
                  {collection.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {collection.label}
                </p>
              </div>
              <span className="wedding-project-card__action" aria-hidden="true">
                ↗
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
