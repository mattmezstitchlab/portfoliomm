import { describe, expect, it } from "vitest";
import {
  calculateWeddingTimeline,
  createDefaultWeddingPlan,
  formatWeddingTime,
  mergeWeddingPlan,
  parseWeddingPlan,
} from "@/lib/wedding-timeline";

describe("timeline du jour du mariage", () => {
  it("propose les temps forts universels et cale la cérémonie sur l’heure choisie", () => {
    const plan = createDefaultWeddingPlan();
    const timeline = calculateWeddingTimeline(plan);
    const ceremony = timeline.find((entry) => entry.moment.anchor);

    expect(timeline.map((entry) => entry.moment.id)).toContain("preparations");
    expect(timeline.map((entry) => entry.moment.id)).toContain("guest-arrival");
    expect(timeline.map((entry) => entry.moment.id)).toContain("cocktail");
    expect(timeline.map((entry) => entry.moment.id)).toContain("first-dance");
    expect(timeline.map((entry) => entry.moment.id)).toContain(
      "guest-departure",
    );
    expect(timeline.map((entry) => entry.moment.id)).not.toContain(
      "first-look",
    );
    expect(ceremony?.startMinute).toBe(15 * 60);
  });

  it("recalcule les préparatifs et la fin sans déplacer le point fixe", () => {
    const plan = createDefaultWeddingPlan();
    plan.moments = plan.moments.map((moment) =>
      moment.id === "first-look"
        ? { ...moment, enabled: true }
        : moment.id === "preparations"
          ? { ...moment, durationMinutes: 180 }
          : moment,
    );
    const timeline = calculateWeddingTimeline(plan);
    const ceremony = timeline.find((entry) => entry.moment.anchor);
    const last = timeline.at(-1);

    expect(timeline.some((entry) => entry.moment.id === "first-look")).toBe(
      true,
    );
    expect(timeline[0]?.startMinute).toBe(15 * 60 - 180 - 35 - 20 - 30 - 20);
    expect(ceremony?.startMinute).toBe(15 * 60);
    expect(last?.endMinute).toBeGreaterThan(24 * 60);
    expect(formatWeddingTime(last!.endMinute)).toContain("(+1 j)");
  });

  it("nettoie une configuration importée et conserve une cérémonie ancre", () => {
    const plan = mergeWeddingPlan({
      coupleNames: "Ada & Sam",
      date: "2027-06-12",
      ceremonyTime: "17:30",
      ceremonyStyle: "symbolique",
      moments: [
        {
          id: "ceremony",
          title: "Cérémonie personnalisée",
          durationMinutes: 900,
          enabled: false,
        },
        {
          id: "ceremony",
          title: "Doublon ignoré",
          durationMinutes: 45,
        },
        {
          id: "custom-toast",
          title: "Toast",
          durationMinutes: 8.4,
          section: "soirée",
        },
      ],
    });
    const ceremony = plan.moments.find((moment) => moment.anchor);
    const toast = plan.moments.find((moment) => moment.id === "custom-toast");

    expect(plan.coupleNames).toBe("Ada & Sam");
    expect(plan.ceremonyTime).toBe("17:30");
    expect(ceremony).toMatchObject({
      title: "Cérémonie personnalisée",
      durationMinutes: 480,
      enabled: true,
      anchor: true,
    });
    expect(toast?.durationMinutes).toBe(8);
    expect(plan.moments).toHaveLength(2);
  });

  it("importe du JSON et revient à la configuration par défaut si l’heure est invalide", () => {
    const plan = parseWeddingPlan(
      JSON.stringify({ coupleNames: "Noa & Lou", ceremonyTime: "25:90" }),
    );
    expect(plan.coupleNames).toBe("Noa & Lou");
    expect(plan.ceremonyTime).toBe("15:00");
    expect(formatWeddingTime(60)).toBe("01:00");
  });
});
