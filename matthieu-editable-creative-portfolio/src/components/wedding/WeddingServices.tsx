import { MODULE_LABELS, type ModuleKind } from "@/lib/provider-modules";

const moduleDescriptions: Record<ModuleKind, string> = {
  galerie: "Montrez vos images et vos reportages.",
  films: "Présentez vos films et extraits.",
  playlist: "Partagez vos morceaux et ambiances.",
  catalogue: "Composez une sélection de prestations.",
  informations: "Rassemblez les détails essentiels.",
};

const services = [
  {
    number: "01",
    title: "Orchestration du jour J",
    text: "Un déroulé pensé pour votre journée : étapes, dépendances et répercussions possibles lorsqu’un horaire évolue.",
    image: "/wedding-media/orchestration-concept.jpg",
    alt: "Illustration conceptuelle d’un déroulé organisé dans le temps",
    request: "Orchestration du jour J",
  },
  {
    number: "02",
    title: "Votre expérience invités",
    text: "Faire-part et mini-site à votre image : nous préparons ensemble les contenus et leur mise en place.",
    image: "/collections-mariage/minimaliste.jpg",
    alt: "Papeterie et mini-site de mariage présentés comme inspiration",
    request: "Expérience invités",
  },
  {
    number: "03",
    title: "Un module sur mesure",
    text: "Une idée particulière pour votre mariage ? Imaginons un outil adapté à vos besoins et à votre façon de célébrer.",
    image: "/projets-mariage/16-42-04.jpg",
    alt: "Aperçu d’une création numérique sur écran",
    request: "Module sur mesure",
  },
] as const;
export function WeddingServices() {
  return (
    <section
      id="outils"
      className="wedding-services"
      aria-labelledby="outils-title"
    >
      <div className="wedding-services__head">
        <div>
          <p className="wedding-services__eyebrow">
            DES IDÉES QUI PRENNENT VIE · À VOTRE RYTHME
          </p>
          <h2 id="outils-title">
            Des outils pensés
            <br />
            <span>pour votre journée.</span>
          </h2>
        </div>
        <p>
          Un seul module ou un ensemble complet : nous imaginons, configurons et
          mettons en place votre expérience au cas par cas. Vous profitez de
          votre mariage, nous nous occupons de la technique.
        </p>
      </div>
      <div className="wedding-services__grid">
        {services.map((item) => (
          <article key={item.number} className="wedding-services__card">
            <img src={item.image} alt={item.alt} loading="lazy" />
            <div className="wedding-services__content">
              <p className="wedding-services__eyebrow">
                {item.number} / ACCOMPAGNEMENT SUR MESURE
              </p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              {item.number === "01" && (
                <a href="/modules/orchestration">Essayer le déroulé ↗</a>
              )}
              {item.number === "02" && (
                <a href="/mariage">Explorer l’atelier mariage ↗</a>
              )}
              <a href={`/?demande=${encodeURIComponent(item.request)}#travaux`}>
                Parler de ce projet ↗
              </a>
            </div>
          </article>
        ))}
      </div>
      <div className="module-catalogue">
        <div className="module-catalogue__intro">
          <p className="wedding-services__eyebrow">À EXPLORER SÉPARÉMENT</p>
          <h3>Des modules à essayer.</h3>
          <p>
            Une galerie, une playlist ou un catalogue : découvrez des exemples
            éditables, seuls ou intégrés à une vitrine. Chaque démonstration
            possède son propre brouillon local.
          </p>
        </div>
        <div className="module-catalogue__links">
          {(Object.keys(MODULE_LABELS) as ModuleKind[]).map((kind, index) => (
            <a
              key={kind}
              href={`/modules/${kind}`}
              aria-label={`Explorer ${MODULE_LABELS[kind]}`}
            >
              <span className="module-catalogue__number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="module-catalogue__card-title">
                {MODULE_LABELS[kind]}
              </span>
              <span className="module-catalogue__description">
                {moduleDescriptions[kind]}
              </span>
              <span className="module-catalogue__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
      </div>
      <p className="wedding-services__note">
        Visuels d’inspiration. Chaque solution est étudiée et proposée sur devis
        ; les fonctionnalités et leur mise en place sont définies ensemble.
      </p>
    </section>
  );
}
