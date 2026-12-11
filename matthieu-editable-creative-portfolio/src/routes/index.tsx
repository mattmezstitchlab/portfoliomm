import { createFileRoute } from "@tanstack/react-router";
import { useEditor } from "@/components/editor/editor-context-store";
import { ProviderCollections } from "@/components/providers/ProviderCollections";
import { WeddingServices } from "@/components/wedding/WeddingServices";
import { WeddingCollections } from "@/components/wedding/WeddingCollections";
import { WeddingCustomProject } from "@/components/wedding/WeddingCustomProject";
import { siteUrl } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AIME WEDDING — Collections et créations sur mesure" },
      {
        name: "description",
        content:
          "Collections de mariage personnalisables, mini-sites et créations sur mesure pour les mariés et les professionnels.",
      },
      { property: "og:site_name", content: "AIME WEDDING" },
      {
        property: "og:title",
        content: "AIME WEDDING — Collections et créations sur mesure",
      },
      {
        property: "og:description",
        content:
          "Collections de mariage personnalisables et créations sur mesure.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:url", content: siteUrl("/") },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: siteUrl("/") }],
  }),
  component: Index,
});

function Index() {
  const { content: data } = useEditor();
  const email = data.email.trim();
  return (
    <div
      id="top"
      className="min-h-screen bg-background px-6 pb-24 font-sans text-foreground md:px-16"
    >
      <main id="main-content">
        <h1 className="sr-only">
          AIME WEDDING — collections et créations mariage
        </h1>
        <WeddingCollections />
        <WeddingServices />
        <ProviderCollections />
        <WeddingCustomProject email={email} />
      </main>
      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs text-muted-foreground">
        <span>AIME WEDDING</span>
        <nav aria-label="Liens de pied de page" className="flex gap-5">
          <a href="#top">Retour en haut ↑</a>
        </nav>
      </footer>
    </div>
  );
}
