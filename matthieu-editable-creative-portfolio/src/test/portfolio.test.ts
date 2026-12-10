import { describe, expect, it } from "vitest";
import { DEFAULT, mergeContent, slugify, uniqueSlug, u } from "@/lib/portfolio";

describe("Contenu et URL des projets", () => {
  it("génère des slugs lisibles et uniques", () => {
    expect(slugify("Éclat & matière")).toBe("eclat-matiere");
    expect(uniqueSlug("Lumen", ["lumen", "lumen-2"])).toBe("lumen-3");
  });

  it("préserve un slug stable quand le titre change et normalise les médias", () => {
    const content = mergeContent({
      works: [
        {
          title: "Nouveau titre",
          slug: "ancienne-url",
          gallery: ["https://cdn.example.org/a.webp", ""],
          galleryAlt: ["Affiche verte"],
          videos: [
            {
              id: "video-1",
              title: "Film",
              url: "https://vimeo.com/123456789",
            },
          ],
        },
      ],
    });

    expect(content.works[0]).toMatchObject({
      title: "Nouveau titre",
      slug: "ancienne-url",
      galleryAlt: ["Affiche verte", "Nouveau titre — image 2"],
      videos: [
        {
          id: "video-1",
          title: "Film",
          url: "https://vimeo.com/123456789",
          poster: "",
        },
      ],
    });
  });
});


describe("Maquettes web de démonstration", () => {
  it("utilise six visuels locaux distincts", () => {
    expect(DEFAULT.works).toHaveLength(6);
    expect(new Set(DEFAULT.works.map((work) => work.image)).size).toBe(6);
    for (const work of DEFAULT.works) {
      expect(work.image).toBe(`/portfolio-concepts/${work.slug}.svg`);
      expect(work.imageAlt).toContain("Maquette de démonstration");
    }
  });
  it("remplace uniquement une image générique historique et conserve les médias personnalisés", () => {
    const original = DEFAULT.works[0];
    const legacy = { ...original, image: u("photo-1618005182384-a83a8bd57fbe") };
    const custom = { ...DEFAULT.works[1], image: "https://example.org/custom.webp", imageAlt: "Mon visuel" };
    const content = mergeContent({ works: [legacy, custom] });
    expect(content.works[0].image).toBe(original.image);
    expect(content.works[1].image).toBe(custom.image);
    expect(content.works[1].imageAlt).toBe(custom.imageAlt);
  });
});
