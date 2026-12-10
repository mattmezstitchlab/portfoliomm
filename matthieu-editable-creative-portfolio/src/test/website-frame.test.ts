import { describe, expect, it } from "vitest";
import { mergeContent } from "@/lib/portfolio";
import { safeFrameUrl } from "@/lib/website-frame";

describe("Aperçus web du portfolio", () => {
  it("n'accepte que des URL web pour l'iframe", () => {
    expect(safeFrameUrl("exemple.com/projet")).toBe(
      "https://exemple.com/projet",
    );
    expect(safeFrameUrl("//exemple.com")).toBe("https://exemple.com/");
    expect(safeFrameUrl("javascript:alert(1)")).toBeNull();
    expect(safeFrameUrl("data:text/html,hello")).toBeNull();
    expect(safeFrameUrl("pas une url")).toBeNull();
  });

  it("ajoute les valeurs de cadrage par défaut aux anciens portfolios", () => {
    const content = mergeContent({
      works: [{ title: "Ancien projet", category: "Identité", year: "2024" }],
    });

    expect(content.works[0]?.frames).toEqual([]);
  });

  it("normalise et conserve un aperçu web sauvegardé", () => {
    const content = mergeContent({
      works: [
        {
          title: "Prototype",
          frames: [
            {
              id: "frame-1",
              title: "Version mobile",
              url: "https://exemple.com",
              device: "mobile",
              viewportWidth: 390,
              viewportHeight: 844,
              zoom: 1.35,
              panX: 12,
              panY: -8,
            },
          ],
        },
      ],
    });

    expect(content.works[0]?.frames[0]).toMatchObject({
      id: "frame-1",
      title: "Version mobile",
      url: "https://exemple.com",
      device: "mobile",
      viewportWidth: 390,
      viewportHeight: 844,
      zoom: 1.35,
      panX: 12,
      panY: -8,
    });
  });
});
