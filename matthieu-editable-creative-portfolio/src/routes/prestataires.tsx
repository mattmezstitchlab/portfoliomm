import { createFileRoute } from "@tanstack/react-router";
import { CatererEditor } from "@/components/providers/CatererEditor";
export const Route = createFileRoute("/prestataires")({
  head: () => ({
    meta: [
      { title: "Atelier prestataire — AIME WEDDING" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CatererEditor,
});
