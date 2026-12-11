import {
  type WeddingMicrositeDraft,
  type WeddingInvitationAppearance,
  type WeddingMicrositeTheme,
} from "@/lib/wedding-microsite";

/** Presets affect design only. Never replace a couple's texts, media or notes. */
export const WEDDING_COLLECTION_PRESETS = {
  mediterranee: {
    name: "Méditerranée",
    theme: "papier",
    envelopeColor: "#d8c9ae",
    invitationAppearance: {
      envelopeStyle: "classique",
      sealStyle: "initiales",
      fontStyle: "classique",
      paperStyle: "ivoire",
      designStyle: "cadre",
    },
  },
  jardin: {
    name: "Jardin",
    theme: "sauge",
    envelopeColor: "#cbd4c0",
    invitationAppearance: {
      envelopeStyle: "diamant",
      sealStyle: "botanique",
      fontStyle: "classique",
      paperStyle: "ivoire",
      designStyle: "cadre",
    },
  },
  minimaliste: {
    name: "Minimaliste",
    theme: "neutre",
    envelopeColor: "#f1f0ed",
    invitationAppearance: {
      envelopeStyle: "classique",
      sealStyle: "sans",
      fontStyle: "moderne",
      paperStyle: "blanc",
      designStyle: "minimal",
    },
  },
  contemporain: {
    name: "Contemporain",
    theme: "ocean",
    envelopeColor: "#b9c9e9",
    invitationAppearance: {
      envelopeStyle: "portefeuille",
      sealStyle: "sans",
      fontStyle: "moderne",
      paperStyle: "blanc",
      designStyle: "editorial",
    },
  },
} as const satisfies Record<
  string,
  {
    name: string;
    theme: WeddingMicrositeTheme;
    envelopeColor: string;
    invitationAppearance: WeddingInvitationAppearance;
  }
>;

export type WeddingCollectionId = keyof typeof WEDDING_COLLECTION_PRESETS;
export function isWeddingCollectionId(
  value: string | null,
): value is WeddingCollectionId {
  return value !== null && Object.hasOwn(WEDDING_COLLECTION_PRESETS, value);
}
export function applyWeddingCollection(
  draft: WeddingMicrositeDraft,
  id: WeddingCollectionId,
): WeddingMicrositeDraft {
  const preset = WEDDING_COLLECTION_PRESETS[id];
  return {
    ...draft,
    collectionStyle: id,
    theme: preset.theme,
    envelopeColor: preset.envelopeColor,
    invitationAppearance: { ...preset.invitationAppearance },
  };
}
