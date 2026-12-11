export type DemoStep = {
  id: string;
  title: string;
  duration: number;
  afterId: string;
  relation: "start" | "end";
  offset: number;
};
export function normalizeDemoSteps(input: unknown): DemoStep[] {
  if (!Array.isArray(input)) throw new Error("Étapes invalides");
  const rows = input.slice(0, 20);
  const seen = new Set<string>();
  return rows.map((value, index) => {
    if (
      !value ||
      typeof value !== "object" ||
      typeof value.title !== "string" ||
      !Number.isFinite(value.duration)
    )
      throw new Error("Étape invalide");
    let id =
      typeof value.id === "string" &&
      /^[a-zA-Z0-9_-]{1,80}$/.test(value.id) &&
      !seen.has(value.id)
        ? value.id
        : `legacy-${index}`;
    while (seen.has(id)) id += "x";
    const afterId =
      typeof value.afterId === "string" && seen.has(value.afterId)
        ? value.afterId
        : typeof value.afterId === "string"
          ? ""
          : index
            ? ([...seen][index - 1] ?? "")
            : "";
    seen.add(id);
    return {
      id,
      title: value.title.slice(0, 100),
      duration: Math.max(0, Math.min(600, Math.round(value.duration))),
      afterId,
      relation: value.relation === "start" ? "start" : "end",
      offset: Number.isFinite(value.offset)
        ? Math.max(0, Math.min(600, Math.round(value.offset)))
        : 0,
    };
  });
}
export function calculateDemoSteps(start: number, steps: DemoStep[]) {
  const result: { step: DemoStep; begin: number; end: number }[] = [];
  for (const step of steps) {
    const parent = result.find((item) => item.step.id === step.afterId);
    const begin =
      (parent
        ? step.relation === "start"
          ? parent.begin
          : parent.end
        : start) + step.offset;
    result.push({ step, begin, end: begin + step.duration });
  }
  return result;
}
