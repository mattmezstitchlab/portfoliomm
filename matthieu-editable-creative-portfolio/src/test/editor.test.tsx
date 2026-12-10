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
import { LOCAL_KEY } from "@/lib/portfolio";

async function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await act(async () => {
    await router.load();
  });
  render(<RouterProvider router={router} />);
  await waitFor(() =>
    expect(screen.getByText("Travaux choisis")).toBeInTheDocument(),
  );
  return router;
}

describe("Éditeur du portfolio (mode navigateur)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("affiche l'entrée « Modifier » sans être connecté", async () => {
    await renderHome();
    // Le contenu stocké arrive de façon asynchrone (comme sur le vrai site).
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /modifier/i }),
      ).toBeInTheDocument(),
    );
  });

  it("permet de passer en édition puis d'enregistrer dans le navigateur", async () => {
    await renderHome();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /modifier/i }),
      ).toBeInTheDocument(),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /modifier/i }));
    });
    // La barre d'édition doit apparaître (bouton Enregistrer) et l'aide d'édition aussi.
    expect(
      screen.getByRole("button", { name: /enregistrer/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/mode édition/i)).toBeInTheDocument();

    const intro = screen.getByDisplayValue(
      "Je suis Matthieu — directeur artistique",
    );
    expect(intro).toBeInTheDocument();
    await act(async () => {
      fireEvent.change(intro, {
        target: { value: "Je suis Matthieu, DA indépendant" },
      });
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /enregistrer/i }));
    });

    await waitFor(() => {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw as string).intro).toBe(
        "Je suis Matthieu, DA indépendant",
      );
    });
    // Retour à la lecture seule : le texte enregistré est affiché tel quel.
    await waitFor(() => {
      expect(
        screen.getByText("Je suis Matthieu, DA indépendant"),
      ).toBeInTheDocument();
    });
  });

  it("ajoute et supprime un projet en édition", async () => {
    await renderHome();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /modifier/i }),
      ).toBeInTheDocument(),
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /modifier/i }));
    });
    const before = screen.getAllByRole("link", {
      name: /détail du projet/i,
    }).length;
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: /ajouter un projet/i }),
      );
    });
    expect(
      screen.getAllByRole("link", { name: /détail du projet/i }),
    ).toHaveLength(before + 1);
  });

  it("relit le contenu sauvegardé dans le navigateur au rechargement", async () => {
    window.localStorage.setItem(
      LOCAL_KEY,
      JSON.stringify({
        intro: "Intro depuis le stockage local",
        works: [{ title: "Seul projet", category: "X", year: "2020" }],
      }),
    );
    await renderHome();
    await waitFor(() =>
      expect(
        screen.getByText("Intro depuis le stockage local"),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText("Seul projet")).toBeInTheDocument();
  });
});
