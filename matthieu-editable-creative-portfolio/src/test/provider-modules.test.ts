import { describe, expect, it } from "vitest";
import {
  MODULE_DEMOS,
  PROVIDER_MODULES,
  parseModuleItems,
  safeModuleUrl,
} from "@/lib/provider-modules";
import { PROVIDER_PRESETS, providerProfile } from "@/lib/provider-presets";
import { normalizeCatererProfile } from "@/lib/caterer-profile";
describe("modules prestataires", () => {
  it("associe un module à chaque métier et préserve les anciens brouillons", () => {
    expect(Object.keys(PROVIDER_MODULES).sort()).toEqual(
      Object.keys(PROVIDER_PRESETS).sort(),
    );
    expect(PROVIDER_MODULES.photographe.kind).toBe("galerie");
    expect(PROVIDER_MODULES.musicien.kind).toBe("playlist");
    const old = normalizeCatererProfile({ name: "Ancien brouillon" });
    expect(old.name).toBe("Ancien brouillon");
    expect(old.moduleItems).toBe("");
    expect(
      parseModuleItems(old.moduleItems, PROVIDER_MODULES.photographe.items),
    ).toEqual(PROVIDER_MODULES.photographe.items);
    expect(providerProfile("videaste").name).toBeTruthy();
    expect(Object.keys(MODULE_DEMOS)).toHaveLength(5);
  });
  it("filtre les liens et les entrées invalides", () => {
    expect(safeModuleUrl("javascript:alert(1)")).toBe("");
    expect(safeModuleUrl("//exemple.fr")).toBe("");
    expect(safeModuleUrl("https://example.fr/film")).toBe(
      "https://example.fr/film",
    );
    expect(
      parseModuleItems(
        JSON.stringify([null, { title: "A", description: "B", media: "" }]),
        [],
      ),
    ).toHaveLength(1);
  });
});

it("propose des champs publics distincts pour les 14 métiers", async () => {
  const { PROVIDER_SPECIALTIES } = await import("@/lib/provider-specialties");
  expect(Object.keys(PROVIDER_SPECIALTIES).sort()).toEqual(
    Object.keys(PROVIDER_PRESETS).sort(),
  );
  for (const fields of Object.values(PROVIDER_SPECIALTIES))
    expect(fields.length).toBeGreaterThanOrEqual(2);
  const items = parseModuleItems(
    JSON.stringify([
      {
        title: "A",
        description: "",
        media: "",
        details: { photo_style: "Documentaire", private_unknown: "À exclure" },
        transcript: "Texte",
        captions: "https://example.org/a.vtt",
      },
    ]),
    [],
  );
  expect(items[0]?.details).toEqual({ photo_style: "Documentaire" });
  expect(items[0]?.transcript).toBe("Texte");
});
