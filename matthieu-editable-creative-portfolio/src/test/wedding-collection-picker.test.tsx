import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import {
  createDefaultWeddingMicrositeDraft,
  WEDDING_MICROSITE_STORAGE_KEY,
} from "@/lib/wedding-microsite";
import { WEDDING_STORAGE_KEY } from "@/lib/wedding-timeline";

async function openAtelier(search = "") {
  window.history.replaceState({}, "", `/mariage${search}`);
  const router = createRouter({
    routeTree,
    context: {
      queryClient: new QueryClient({
        defaultOptions: { queries: { retry: false } },
      }),
    },
    history: createMemoryHistory({ initialEntries: [`/mariage${search}`] }),
  });
  await act(async () => {
    await router.load();
  });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { name: /Choisissez l’univers/ });
}
beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
});

describe("choix d’une collection dans l’atelier", () => {
  it("ne crée pas de brouillon avant le choix et applique le style sélectionné", async () => {
    await openAtelier();
    expect(localStorage.getItem(WEDDING_STORAGE_KEY)).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Reprendre mon projet" }),
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Voir la collection Jardin" }),
    );
    expect(screen.getByTitle("Aperçu du mini-site Jardin")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Choisir cette collection" }),
    );
    expect(
      await screen.findByRole("button", { name: "Ouvrir l’enveloppe" }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY) || "{}"),
    ).toMatchObject({
      collectionStyle: "jardin",
      theme: "sauge",
      invitationAppearance: { sealStyle: "botanique" },
    });
  });
  it("propose de reprendre ou changer le style sans effacer les données", async () => {
    const draft = {
      ...createDefaultWeddingMicrositeDraft(),
      story: "Notre histoire",
      privateMenuNotes: "Note privée",
    };
    localStorage.setItem(WEDDING_MICROSITE_STORAGE_KEY, JSON.stringify(draft));
    await openAtelier();
    expect(
      screen.getByRole("button", { name: "Reprendre mon projet" }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Voir la collection Contemporain" }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: /Appliquer cette collection à mon projet/,
      }),
    );
    expect(
      await screen.findByRole("button", { name: "Ouvrir l’enveloppe" }),
    ).toBeInTheDocument();
    const updated = JSON.parse(
      localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY) || "{}",
    );
    expect(updated).toMatchObject({
      collectionStyle: "contemporain",
      story: "Notre histoire",
      privateMenuNotes: "Note privée",
    });
  });
  it("reprend le brouillon sans remplacer les choix de style", async () => {
    const draft = {
      ...createDefaultWeddingMicrositeDraft(),
      envelopeColor: "#112233",
      story: "Un texte",
    };
    localStorage.setItem(WEDDING_MICROSITE_STORAGE_KEY, JSON.stringify(draft));
    await openAtelier();
    fireEvent.click(
      screen.getByRole("button", { name: "Reprendre mon projet" }),
    );
    await screen.findByRole("button", { name: "Ouvrir l’enveloppe" });
    await waitFor(() =>
      expect(
        JSON.parse(localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY) || "{}"),
      ).toMatchObject({ envelopeColor: "#112233", story: "Un texte" }),
    );
  });
  it("propose la collection Minimaliste et l’applique à l’enveloppe", async () => {
    await openAtelier();
    fireEvent.click(
      screen.getByRole("button", { name: "Voir la collection Minimaliste" }),
    );
    expect(
      screen.getByTitle("Aperçu du mini-site Minimaliste"),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Choisir cette collection" }),
    );
    await screen.findByRole("button", { name: "Ouvrir l’enveloppe" });
    expect(
      JSON.parse(localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY) || "{}"),
    ).toMatchObject({
      collectionStyle: "minimaliste",
      theme: "neutre",
      invitationAppearance: { fontStyle: "moderne", designStyle: "minimal" },
    });
  });
  it("présélectionne une collection depuis la galerie", async () => {
    await openAtelier("?collection=jardin");
    expect(screen.getByTitle("Aperçu du mini-site Jardin")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Voir la collection Jardin" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY)).toBeNull();
  });
});
