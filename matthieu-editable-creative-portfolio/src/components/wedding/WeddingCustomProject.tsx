import { useEffect, useState, type FormEvent } from "react";

const field =
  "mt-2 w-full rounded-none border border-border bg-background px-3 py-3 text-sm text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring";

/** A mailto request: the visitor must send it from their own mail client. */
export function WeddingCustomProject({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [mailLink, setMailLink] = useState("");
  const [request, setRequest] = useState("");
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("demande");
    const allowed = [
      "Orchestration du jour J",
      "Expérience invités",
      "Module sur mesure",
      "Collection Méditerranée",
      "Collection Jardin",
      "Collection Contemporain",
      "Collection Minimaliste",
    ];
    if (value && allowed.includes(value)) {
      setRequest(value);
      setOpen(true);
    }
  }, []);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const prepareRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!emailValid) return;
    const values = new FormData(event.currentTarget);
    const get = (name: string) => String(values.get(name) ?? "").trim();
    const needs = values.getAll("needs").map(String);
    const body = [
      `Nom : ${get("name")}`,
      `Adresse e-mail : ${get("email")}`,
      `Profil : ${get("profile")}`,
      `Date du mariage ou échéance : ${get("date") || "À préciser"}`,
      `Lieu : ${get("location") || "À préciser"}`,
      `Besoins : ${needs.length ? needs.join(", ") : "À préciser"}`,
      `Budget indicatif : ${get("budget") || "À préciser"}`,
      "",
      "Projet et besoins :",
      get("project"),
    ].join("\n");
    setMailLink(
      `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent("Demande de devis — création mariage sur mesure")}&body=${encodeURIComponent(body)}`,
    );
  };
  return (
    <section
      id="travaux"
      aria-labelledby="custom-title"
      className="border-b border-border py-16 md:py-24"
    >
      <div className="wedding-custom-hero">
        <img
          src="/projets-mariage/16-42-04.jpg"
          alt="Aperçu du projet Le Monde Aime sur un écran d’ordinateur"
          className="wedding-custom-hero__image"
          loading="lazy"
        />
        <div className="wedding-custom-hero__content">
          <p className="text-xs font-medium uppercase tracking-[.18em] text-muted-foreground">
            Création libre · Sur mesure
          </p>
          <h2
            id="custom-title"
            className="mt-4 text-4xl font-medium leading-[1.03] tracking-[-.05em] md:text-5xl"
          >
            Votre histoire,
            <br />
            sans modèle imposé.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
            Un mini-site, un faire-part ou une expérience entièrement imaginée
            pour votre mariage ? Vous êtes wedding planner ou professionnel et
            avez besoin d’un site ou d’une interface ? Parlons de votre projet
            pour préparer un devis adapté.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="demande-devis"
            className="mt-7 rounded-full bg-foreground px-6 py-3.5 text-sm font-medium text-background hover:opacity-80"
          >
            Parler de mon projet <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
      {open && (
        <div
          id="demande-devis"
          className="mt-12 max-w-3xl border-t border-border pt-8"
        >
          <h3 className="text-2xl font-medium tracking-tight">
            Racontez-moi votre projet
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Ces informations m’aideront à comprendre vos besoins et à préparer
            un devis. Aucun envoi automatique : votre messagerie s’ouvrira avec
            votre demande à vérifier et envoyer.
          </p>
          <form
            onSubmit={prepareRequest}
            onChange={() => setMailLink("")}
            className="mt-7 grid gap-5 sm:grid-cols-2"
          >
            <label className="text-sm font-medium">
              Votre nom *
              <input
                className={field}
                name="name"
                required
                maxLength={120}
                autoComplete="name"
              />
            </label>
            <label className="text-sm font-medium">
              Votre e-mail *
              <input
                className={field}
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
              />
            </label>
            <label className="text-sm font-medium">
              Vous êtes
              <select
                className={field}
                name="profile"
                defaultValue="Futurs mariés"
              >
                <option>Futurs mariés</option>
                <option>Wedding planner</option>
                <option>Professionnel du mariage</option>
                <option>Autre</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Date du mariage ou échéance
              <input className={field} name="date" type="date" />
            </label>
            <label className="text-sm font-medium">
              Lieu ou ville
              <input className={field} name="location" maxLength={160} />
            </label>
            <label className="text-sm font-medium">
              Budget indicatif
              <input
                className={field}
                name="budget"
                maxLength={100}
                placeholder="Facultatif"
              />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium">
                Vous avez besoin de
              </legend>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm">
                {[
                  "Mini-site de mariage",
                  "Faire-part",
                  "Site professionnel",
                  "Interface d’organisation",
                  "Autre",
                ].map((item) => (
                  <label key={item} className="flex items-center gap-2">
                    <input type="checkbox" name="needs" value={item} />
                    {item}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="text-sm font-medium sm:col-span-2">
              Parlez-moi de votre projet *
              <textarea
                className={field}
                name="project"
                required
                maxLength={4000}
                rows={6}
                placeholder="Vos envies, les fonctionnalités souhaitées, vos inspirations…"
                defaultValue={
                  request ? `Je souhaite discuter de : ${request}.\n\n` : ""
                }
              />
            </label>
            {!emailValid && (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                L’adresse de contact n’est pas encore configurée. La demande ne
                peut pas être préparée pour le moment.
              </p>
            )}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={!emailValid}
                className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background disabled:opacity-50"
              >
                Préparer ma demande
              </button>
            </div>
          </form>
          {mailLink && (
            <div
              role="status"
              className="mt-6 border border-border bg-card p-5"
            >
              <p className="text-sm leading-relaxed">
                Votre demande est prête. Ouvrez votre messagerie pour la relire
                et l’envoyer ; elle n’a pas encore été transmise.
              </p>
              <a
                href={mailLink}
                className="mt-4 inline-flex rounded-full border border-foreground px-5 py-3 text-sm font-medium hover:bg-muted"
              >
                Ouvrir ma messagerie ↗
              </a>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
