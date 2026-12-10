import { describe, expect, it } from "vitest";
import { resolveProjectVideo } from "@/lib/project-media";

describe("Médias vidéo des études de cas", () => {
  it("utilise des lecteurs privés pour YouTube et Vimeo", () => {
    expect(resolveProjectVideo("https://youtu.be/abc1234")).toMatchObject({
      kind: "embed",
      provider: "YouTube",
      url: "https://www.youtube-nocookie.com/embed/abc1234",
    });
    expect(resolveProjectVideo("https://vimeo.com/123456789")).toMatchObject({
      kind: "embed",
      provider: "Vimeo",
      url: "https://player.vimeo.com/video/123456789",
    });
  });

  it("lit un fichier vidéo direct et laisse un lien de repli pour les autres plateformes", () => {
    expect(
      resolveProjectVideo("https://cdn.example.org/film.mp4?version=2"),
    ).toMatchObject({
      kind: "file",
      provider: "fichier vidéo",
    });
    expect(resolveProjectVideo("https://example.org/film")).toMatchObject({
      kind: "link",
      provider: "lien externe",
    });
  });

  it("refuse les URL non web ou les identifiants intégrés à une URL", () => {
    expect(resolveProjectVideo("javascript:alert(1)")).toBeNull();
    expect(
      resolveProjectVideo("https://user:pass@example.org/video.mp4"),
    ).toBeNull();
    expect(resolveProjectVideo("  ")).toBeNull();
  });
});
