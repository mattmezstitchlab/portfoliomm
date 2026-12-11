import { describe, expect, it } from "vitest";
import { buildWeddingCollectionPreview } from "@/lib/wedding-collection-preview";

describe("aperçus des collections mariage", () => {
  it.each([
    ["mediterranee", "Camille &amp; Alex", "#f7f4ee"],
    ["jardin", "Louise &amp; Gabriel", "#f1f4ef"],
    ["contemporain", "Jeanne &amp; Sacha", "#f1f4fb"],
    ["minimaliste", "Léa &amp; Jules", "#ffffff"],
  ] as const)("présente l’exemple %s et ses sections", (id, names, color) => {
    const html = buildWeddingCollectionPreview(id);
    expect(html).toContain(names);
    expect(html).toContain(color);
    expect(html).toContain("Le fil de la journée");
    expect(html).toContain("Infos pratiques");
    expect(html).toContain("Le menu");
    expect(html).toContain("Serez-vous des nôtres");
    expect(html).toContain('src="/wedding-media/');
    expect(html).toContain("disabled>Adresse e-mail à renseigner");
  });
});
