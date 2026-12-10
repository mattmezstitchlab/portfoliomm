import { describe, expect, it } from "vitest";
import { mergeContent, slugify, uniqueSlug } from "@/lib/portfolio";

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
