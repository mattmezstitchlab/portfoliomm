import { describe, expect, it } from "vitest";
import { buildCatererHtml } from "@/components/providers/CatererEditor";
import {
  DEFAULT_CATERER_PROFILE,
  normalizeCatererProfile,
  safeProfileImage,
} from "@/lib/caterer-profile";

describe("profil traiteur", () => {
  it("exporte uniquement les informations publiques et échappe les contenus", () => {
    const profile = {
      ...DEFAULT_CATERER_PROFILE,
      name: "<script>alert(1)</script>",
      privateServices: "SECRET LOGISTIQUE",
      privateMenu: "SECRET MENU",
      privateProjects: "SECRET PROJET",
    };
    const html = buildCatererHtml(profile, "https://example.fr");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain("SECRET LOGISTIQUE");
    expect(html).not.toContain("SECRET MENU");
    expect(html).not.toContain("SECRET PROJET");
    expect(html).toContain(
      "https://example.fr/prestataires/traiteur-table.jpg",
    );
  });
  it("refuse les adresses d’image dangereuses et restaure les valeurs manquantes", () => {
    expect(safeProfileImage("javascript:alert(1)")).toBe("");
    expect(safeProfileImage("data:image/svg+xml;base64,PHN2Zz4=")).toBe("");
    const data = "data:image/jpeg;base64," + "A".repeat(8000);
    expect(normalizeCatererProfile({ featureImage: data }).featureImage).toBe(
      data,
    );
    expect(
      buildCatererHtml(
        { ...DEFAULT_CATERER_PROFILE, featureImage: data },
        "https://example.fr",
      ),
    ).toContain(data);
    expect(safeProfileImage("//evil.example/test.jpg")).toBe("");
    expect(safeProfileImage("https://example.com/photo.jpg")).toBe(
      "https://example.com/photo.jpg",
    );
    expect(normalizeCatererProfile({ name: "Une maison" }).name).toBe(
      "Une maison",
    );
    expect(() => normalizeCatererProfile(null)).toThrow();
  });
});

it("exporte le module métier personnalisé sans ses notes privées", () => {
  const profile = normalizeCatererProfile({
    name: "Studio",
    modulePrivate: "SECRET MODULE",
    moduleItems: JSON.stringify([
      {
        title: "Ma série",
        description: "Un moment choisi",
        media: "/media-inspiration/photographe.jpg",
      },
      {
        title: "Lien dangereux",
        description: "Test",
        media: "javascript:alert(1)",
      },
    ]),
  });
  const html = buildCatererHtml(profile, "https://example.fr", "photographe");
  expect(html).toContain("Reportages photographiques");
  expect(html).toContain("Ma série");
  expect(html).toContain(
    "https://example.fr/media-inspiration/photographe.jpg",
  );
  expect(html).not.toContain("SECRET MODULE");
  expect(html).not.toContain("javascript:alert");
});

it("rend les champs métier, sous-titres et transcription sans lien de contact fictif", () => {
  const profile = normalizeCatererProfile({
    name: "Studio",
    contact: "bonjour@example.fr",
    moduleItems: JSON.stringify([
      {
        title: "Notre film",
        description: "",
        media: "https://example.org/film.mp4",
        captions: "https://example.org/film.vtt",
        transcript: "La cérémonie commence.",
        details: { video_format: "Film long", video_duration: "5 minutes" },
      },
    ]),
  });
  const html = buildCatererHtml(profile, "https://example.fr", "videaste");
  expect(html).toContain("Film long");
  expect(html).toContain('kind="captions"');
  expect(html).toContain("https://example.org/film.vtt");
  expect(html).toContain("La cérémonie commence.");
  expect(html).not.toContain("mailto:bonjour%40example.fr");
});
