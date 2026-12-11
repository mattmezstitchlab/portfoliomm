import { PROVIDER_PRESETS, type ProviderId } from "@/lib/provider-presets";
export function ProviderCollections() {
  return (
    <section
      id="prestataires"
      className="border-b border-border py-16 md:py-24"
      aria-labelledby="prestataires-heading"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">
            Un espace pour les professionnels
          </p>
          <h2
            id="prestataires-heading"
            className="max-w-3xl text-5xl font-medium leading-[.95] tracking-[-.055em] md:text-7xl"
          >
            Votre métier,
            <br />
            <span className="text-muted-foreground">votre univers.</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Découvrez des exemples de pages pour les professionnels du mariage.
          Nous les adaptons à votre métier, à vos images et à vos besoins.
        </p>
      </div>
      <div className="wedding-card-grid wedding-card-grid--collections">
        {(Object.keys(PROVIDER_PRESETS) as ProviderId[]).map((id) => {
          const item = PROVIDER_PRESETS[id];
          return (
            <a
              key={id}
              className="wedding-project-card group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href={`/prestataires?metier=${id}`}
              aria-label={`Découvrir le profil ${item.label}`}
            >
              <div className="wedding-project-card__image bg-neutral-100">
                <img
                  className="wedding-project-card__photo"
                  src={item.image}
                  alt=""
                  loading="lazy"
                />
              </div>
              <div className="wedding-project-card__caption">
                <div>
                  <h3 className="text-xl font-medium tracking-tight">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.descriptor}
                  </p>
                </div>
                <span
                  className="wedding-project-card__action"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </div>
            </a>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Exemples fictifs de pages personnalisables, fondées sur une même mise en
        page.
      </p>
    </section>
  );
}
