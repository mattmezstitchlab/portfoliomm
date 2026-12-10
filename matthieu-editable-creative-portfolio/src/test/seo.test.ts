import { describe, expect, it } from "vitest";
import { DEFAULT, mergeContent } from "@/lib/portfolio";
import { buildSitemapXml, homeSeo, projectSeo } from "@/lib/seo";

describe("SEO du portfolio", () => {
  it("produit des métadonnées de projet depuis le contenu publié", () => {
    const content = mergeContent({
      works: [
        {
          title: "Éclat & matière",
          slug: "eclat-matiere",
          description: "Une identité visuelle singulière.",
          image: "https://cdn.example.org/eclat.webp",
          imageAlt: "Affiche orange et typographie sérif",
        },
      ],
    });

    expect(projectSeo("eclat-matiere", content)).toMatchObject({
      title: "Éclat & matière",
      description: "Une identité visuelle singulière.",
      url: "https://portfolio.lemondeaime.com/projets/eclat-matiere",
      image: "https://cdn.example.org/eclat.webp",
      imageAlt: "Affiche orange et typographie sérif",
    });
  });

  it("retourne un sitemap XML avec l’accueil et les projets, sans contenus privés", () => {
    const xml = buildSitemapXml(DEFAULT);
    expect(xml).toContain("https://portfolio.lemondeaime.com/");
    expect(xml).toContain("/projets/lumen");
    expect(xml).not.toContain("/connexion");
    expect(xml).toContain("<urlset");
  });

  it("garde une description de page d’accueil non vide", () => {
    expect(homeSeo(DEFAULT).description.length).toBeGreaterThan(40);
  });
});
