import { describe, expect, it } from "vitest";
import {
  buildWeddingMicrositeHtml,
  buildWeddingRsvpMailto,
  createDefaultWeddingMicrositeDraft,
  createWeddingMicrositeProject,
  normalizeWeddingMediaUrl,
  normalizeWeddingMicrositeDraft,
  parseWeddingMicrositeProject,
  weddingVideoMimeType,
} from "@/lib/wedding-microsite";
import {
  DEFAULT_WEDDING_GALLERY_IDS,
  WEDDING_MEDIA_LIBRARY,
} from "@/lib/wedding-media";
import { createDefaultWeddingPlan } from "@/lib/wedding-timeline";

describe("mini-site de mariage", () => {
  it("propose 34 images et 3 vidéos locales avec provenance", () => {
    const repositories = new Set(
      WEDDING_MEDIA_LIBRARY.map((asset) => asset.sourceRepo),
    );

    expect(
      WEDDING_MEDIA_LIBRARY.filter((asset) => asset.kind === "image"),
    ).toHaveLength(34);
    expect(
      WEDDING_MEDIA_LIBRARY.filter((asset) => asset.kind === "video"),
    ).toHaveLength(3);
    expect(repositories.size).toBe(4);
    expect(
      WEDDING_MEDIA_LIBRARY.every(
        (asset) =>
          asset.url.startsWith("/wedding-media/") &&
          asset.sourceUrl.startsWith("https://github.com/") &&
          asset.sourcePath.length > 0,
      ),
    ).toBe(true);
    expect(
      WEDDING_MEDIA_LIBRARY.find((asset) => asset.id === "vow-booth")?.url,
    ).toBe("/wedding-media/vow-booth.png");
    expect(
      WEDDING_MEDIA_LIBRARY.find((asset) => asset.id === "byaime-video-vows")
        ?.url,
    ).toBe("/wedding-media/byaime-video-vows.mp4");
  });

  it("propose un brouillon par défaut avec une couverture et une galerie", () => {
    const draft = createDefaultWeddingMicrositeDraft();

    expect(draft.heroMediaId).toBe("minisite-hero-wedding");
    expect(draft.galleryMediaIds).toEqual([...DEFAULT_WEDDING_GALLERY_IDS]);
    expect(draft.rsvpEmail).toBe("");
    expect(draft.customMedia).toEqual([]);
  });

  it("n’accepte que des URL HTTPS directes et reconnaît les formats vidéo", () => {
    expect(normalizeWeddingMediaUrl("https://media.example/photo.jpg")).toBe(
      "https://media.example/photo.jpg",
    );
    expect(normalizeWeddingMediaUrl("http://media.example/photo.jpg")).toBe(
      null,
    );
    expect(normalizeWeddingMediaUrl("javascript:alert(1)")).toBe(null);
    expect(normalizeWeddingMediaUrl("data:image/png;base64,AAAA")).toBe(null);
    expect(
      normalizeWeddingMediaUrl("https://user:secret@media.example/photo.jpg"),
    ).toBe(null);
    expect(
      weddingVideoMimeType("https://media.example/clip.webm?format=1"),
    ).toBe("video/webm");
    expect(weddingVideoMimeType("https://media.example/film.MOV")).toBe(
      "video/quicktime",
    );
    expect(weddingVideoMimeType("/wedding-media/film.mp4")).toBe("video/mp4");
  });

  it("nettoie les champs importés, les médias et les sélections de galerie", () => {
    const draft = normalizeWeddingMicrositeDraft({
      introduction: "  Notre journée  ",
      theme: "surprise",
      rsvpDeadline: "2027-02-31",
      heroMediaId: "byaime-video-vows",
      galleryMediaIds: [
        "minisite-couple-paris",
        "minisite-couple-paris",
        "bad id",
        "unknown-image",
      ],
      customMedia: [
        {
          id: "user-photo-1",
          kind: "image",
          title: "Photo personnelle",
          url: "https://media.example/photo.jpg",
        },
        {
          id: "user-bad-1",
          kind: "video",
          title: "Lien non sécurisé",
          url: "http://media.example/video.mp4",
        },
        {
          id: "minisite-couple-paris",
          kind: "image",
          title: "ID de la bibliothèque",
          url: "https://media.example/photo.jpg",
        },
      ],
    });

    expect(draft.introduction).toBe("Notre journée");
    expect(draft.theme).toBe("papier");
    expect(draft.rsvpDeadline).toBe("");
    expect(draft.heroMediaId).toBe("minisite-hero-wedding");
    expect(draft.galleryMediaIds).toEqual(["minisite-couple-paris"]);
    expect(draft.customMedia).toHaveLength(1);
  });

  it("exporte et réimporte un projet du jour J et du mini-site", () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = "Camille & Alex";
    plan.date = "2027-06-12";
    const draft = createDefaultWeddingMicrositeDraft();
    draft.theme = "sauge";
    draft.rsvpEmail = "camille+reponses@example.fr";
    const project = createWeddingMicrositeProject(plan, draft);
    const restored = parseWeddingMicrositeProject(JSON.stringify(project));

    expect(restored.plan.coupleNames).toBe("Camille & Alex");
    expect(restored.draft.theme).toBe("sauge");
    expect(restored.draft.rsvpEmail).toBe("camille+reponses@example.fr");
    expect(() => parseWeddingMicrositeProject("{}")).toThrow(
      "Ce fichier n’est pas un projet de mini-site reconnu.",
    );
  });

  it("fabrique un lien mailto encodé sans enregistrer les réponses", () => {
    const href = buildWeddingRsvpMailto(
      "camille+reponses@example.fr",
      "Camille & Alex",
      {
        name: "Léa Martin",
        attendance: "oui",
        guests: 2,
        note: "Sans gluten & merci !",
      },
    );

    expect(href).toMatch(/^mailto:camille%2Breponses@example\.fr\?/);
    expect(decodeURIComponent(href ?? "")).toContain("Camille & Alex");
    expect(decodeURIComponent(href ?? "")).toContain("Léa Martin");
    expect(
      buildWeddingRsvpMailto("pas-une-adresse", "Couple", {
        name: "Invité",
        attendance: "non",
        guests: 1,
        note: "",
      }),
    ).toBe(null);
  });

  it("génère une page HTML qui échappe le contenu et référence les médias", () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = '<script>alert("non")</script>';
    plan.date = "2027-06-12";
    plan.venue = "Le <jardin>";
    const draft = createDefaultWeddingMicrositeDraft();
    draft.story = "Bienvenue <script>alert(1)</script>";
    draft.rsvpEmail = "mariage@example.fr";

    const html = buildWeddingMicrositeHtml(plan, draft);

    expect(html).toContain("<!doctype html>");
    expect(html).toContain(
      "&lt;script&gt;alert(&quot;non&quot;)&lt;/script&gt;",
    );
    expect(html).toContain("Bienvenue &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain('<script>alert("non")</script>');
    expect(html).toContain('id="rsvp-form"');
    expect(html).toContain('data-email="mariage@example.fr"');
    expect(html).toContain("Ce mini-site ne stocke ni ne centralise les RSVP.");
    expect(html).toContain(
      "https://portfolio.lemondeaime.com/wedding-media/byaime-video-vows.mp4",
    );
    expect(html).toContain(
      '<source src="https://portfolio.lemondeaime.com/wedding-media/byaime-video-vows.mp4" type="video/mp4">',
    );
    expect(html).toContain("--accent:#5f4a3a");
  });
});
