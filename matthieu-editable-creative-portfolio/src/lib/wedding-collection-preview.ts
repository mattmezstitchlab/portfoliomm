import {
  applyWeddingCollection,
  type WeddingCollectionId,
} from "@/lib/wedding-collections";
import {
  buildWeddingMicrositeHtml,
  createDefaultWeddingMicrositeDraft,
} from "@/lib/wedding-microsite";
import { createDefaultWeddingPlan } from "@/lib/wedding-timeline";
import { siteUrl } from "@/lib/seo";

/** Isolated fictional examples; these never read or write the user's saved project. */
export function buildWeddingCollectionPreview(id: WeddingCollectionId): string {
  const samples = {
    mediterranee: {
      coupleNames: "Camille & Alex",
      venue: "Domaine des Oliviers",
      introduction: "Une journée sous le soleil, ensemble.",
      story:
        "Nous avons hâte de vous retrouver pour célébrer notre histoire, entourés de ceux que nous aimons.",
      practicalInfo:
        "Rendez-vous au Domaine des Oliviers. Un parking est prévu sur place.",
      menu: "Saveurs du soleil et dîner à partager sous les étoiles.",
    },
    jardin: {
      coupleNames: "Louise & Gabriel",
      venue: "Jardin des Tilleuls",
      introduction: "Un jardin, une fête, et vous.",
      story:
        "Au milieu des fleurs et des arbres, nous serons heureux de partager cette journée avec vous.",
      practicalInfo:
        "La cérémonie aura lieu dans le jardin. Pensez à prévoir des chaussures confortables.",
      menu: "Un repas de saison, suivi de douceurs à partager.",
    },
    minimaliste: {
      coupleNames: "Léa & Jules",
      venue: "Maison des Tilleuls",
      introduction: "Une journée à partager.",
      story: "Nous avons hâte de célébrer ce moment avec vous.",
      practicalInfo:
        "Retrouvez-nous à la Maison des Tilleuls. Toutes les informations pratiques seront précisées ici.",
      menu: "Un dîner à partager ensemble.",
    },
    contemporain: {
      coupleNames: "Jeanne & Sacha",
      venue: "La Maison Bleue",
      introduction: "On se dit oui. Vous venez ?",
      story:
        "Une journée à notre image : des gens qu’on aime, de la musique et beaucoup de joie.",
      practicalInfo:
        "La Maison Bleue est accessible en transports en commun. La fête se poursuit en intérieur.",
      menu: "Cocktail créatif, dîner convivial et surprises sucrées.",
    },
  } as const;
  const sample = samples[id];
  const plan = {
    ...createDefaultWeddingPlan(),
    coupleNames: sample.coupleNames,
    date: "2028-06-17",
    ceremonyTime: "15:00",
    venue: sample.venue,
  };
  const draft = {
    ...applyWeddingCollection(createDefaultWeddingMicrositeDraft(), id),
    introduction: sample.introduction,
    story: sample.story,
    practicalInfo: sample.practicalInfo,
    menu: sample.menu,
    rsvpEmail: "",
  };
  // Exported documents use the configured public domain; previews must load
  // bundled media from the current preview origin instead.
  return buildWeddingMicrositeHtml(plan, draft).replaceAll(
    siteUrl("/wedding-media/"),
    "/wedding-media/",
  );
}
