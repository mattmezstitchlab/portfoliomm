import { describe, expect, it } from "vitest";
import {
  applyWeddingCollection,
  isWeddingCollectionId,
  type WeddingCollectionId,
} from "@/lib/wedding-collections";
import {
  createDefaultWeddingMicrositeDraft,
  parseWeddingMicrositeDraft,
} from "@/lib/wedding-microsite";

describe("collections mariage", () => {
  it("applique une harmonie sans modifier les contenus et notes du couple", () => {
    const draft = createDefaultWeddingMicrositeDraft();
    draft.story = "Notre histoire";
    draft.privateVenueNotes = "Note privée";
    draft.galleryMediaIds = [];
    const next = applyWeddingCollection(draft, "jardin");
    expect(next.theme).toBe("sauge");
    expect(next.collectionStyle).toBe("jardin");
    expect(next.invitationAppearance.sealStyle).toBe("botanique");
    expect(next.story).toBe("Notre histoire");
    expect(next.privateVenueNotes).toBe("Note privée");
    expect(next.galleryMediaIds).toEqual([]);
    expect(draft.theme).toBe("papier");
    expect(parseWeddingMicrositeDraft(JSON.stringify(next))).toEqual(next);
  });
  it("préserve les contenus et notes à travers tous les changements de collection", () => {
    const original = {
      ...createDefaultWeddingMicrositeDraft(),
      story: "Notre histoire",
      invitationText: "Notre invitation",
      menu: "Menu public",
      practicalInfo: "Infos publiques",
      privateMenuNotes: "Allergies privées",
      privateVenueNotes: "Code privé",
      rsvpEmail: "nous@example.fr",
      galleryMediaIds: ["vow-booth"],
    };
    let current = original;
    for (const id of [
      "mediterranee",
      "jardin",
      "contemporain",
      "minimaliste",
    ] as WeddingCollectionId[]) {
      current = parseWeddingMicrositeDraft(
        JSON.stringify(applyWeddingCollection(current, id)),
      );
      expect(current).toMatchObject({
        collectionStyle: id,
        story: original.story,
        invitationText: original.invitationText,
        menu: original.menu,
        practicalInfo: original.practicalInfo,
        privateMenuNotes: original.privateMenuNotes,
        privateVenueNotes: original.privateVenueNotes,
        rsvpEmail: original.rsvpEmail,
        galleryMediaIds: original.galleryMediaIds,
      });
    }
  });

  it("conserve la collection minimaliste et les données personnelles après sérialisation", () => {
    const original = {
      ...createDefaultWeddingMicrositeDraft(),
      story: "Notre texte",
      privateMenuNotes: "Notre note",
    };
    const draft = applyWeddingCollection(original, "minimaliste");
    expect(draft).toMatchObject({
      collectionStyle: "minimaliste",
      theme: "neutre",
      story: "Notre texte",
      privateMenuNotes: "Notre note",
      invitationAppearance: {
        fontStyle: "moderne",
        paperStyle: "blanc",
        designStyle: "minimal",
      },
    });
    expect(parseWeddingMicrositeDraft(JSON.stringify(draft))).toEqual(draft);
  });
  it("reconnaît les identifiants et conserve le thème bleu", () => {
    expect(isWeddingCollectionId("contemporain")).toBe(true);
    expect(isWeddingCollectionId("__proto__")).toBe(false);
    const next = applyWeddingCollection(
      createDefaultWeddingMicrositeDraft(),
      "contemporain",
    );
    expect(parseWeddingMicrositeDraft(JSON.stringify(next)).theme).toBe(
      "ocean",
    );
  });
});
