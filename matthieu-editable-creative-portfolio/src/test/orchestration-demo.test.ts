import { describe, expect, it } from "vitest";
import {
  calculateDemoSteps,
  normalizeDemoSteps,
} from "@/lib/orchestration-demo";
describe("orchestration locale", () => {
  it("reprend les anciens projets séquentiels et propage les durées", () => {
    const items = normalizeDemoSteps([
      { title: "A", duration: 30 },
      { title: "B", duration: 20 },
      { title: "C", duration: 15 },
    ]);
    expect(calculateDemoSteps(840, items).map((x) => x.begin)).toEqual([
      840, 870, 890,
    ]);
    items[0]!.duration = 60;
    expect(calculateDemoSteps(840, items).map((x) => x.begin)).toEqual([
      840, 900, 920,
    ]);
  });
  it("calcule des étapes simultanées avec marge et rejette les dépendances futures", () => {
    const items = normalizeDemoSteps([
      {
        id: "a",
        title: "A",
        duration: 30,
        afterId: "",
        relation: "end",
        offset: 0,
      },
      {
        id: "b",
        title: "B",
        duration: 20,
        afterId: "a",
        relation: "start",
        offset: 10,
      },
      { id: "c", title: "C", duration: 15, afterId: "d" },
    ]);
    expect(calculateDemoSteps(840, items).map((x) => x.begin)).toEqual([
      840, 850, 840,
    ]);
  });
});
