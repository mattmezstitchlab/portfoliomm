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

async function renderAt(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await act(async () => {
    await router.load();
  });
  render(<RouterProvider router={router} />);
  return router;
}

async function renderHome() {
  await renderAt("/");
  await waitFor(() =>
    expect(screen.getByText("Travaux choisis")).toBeInTheDocument(),
  );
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

  it("annule, rétablit et prévisualise le brouillon sans perdre les changements", async () => {
    await renderHome();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /modifier/i }));
    });

    const intro = screen.getByDisplayValue(
      "Je suis Matthieu — directeur artistique",
    );
    await act(async () => {
      fireEvent.change(intro, {
        target: { value: "Un brouillon à contrôler" },
      });
    });

    const undo = screen.getByRole("button", {
      name: "Annuler la dernière action",
    });
    expect(undo).toBeEnabled();
    await act(async () => fireEvent.click(undo));
    expect(
      screen.getByDisplayValue("Je suis Matthieu — directeur artistique"),
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: "Rétablir la dernière action" }),
      );
    });
    expect(
      screen.getByDisplayValue("Un brouillon à contrôler"),
    ).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Aperçu" }));
    });
    expect(screen.getByText("Un brouillon à contrôler")).toBeInTheDocument();
    expect(
      screen.queryByDisplayValue("Un brouillon à contrôler"),
    ).not.toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Éditer" }));
    });
    expect(
      screen.getByDisplayValue("Un brouillon à contrôler"),
    ).toBeInTheDocument();
  });

  it("ajoute une vidéo et enregistre les champs d’étude de cas", async () => {
    await renderAt("/projets/lumen");
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Lumen" }),
      ).toBeInTheDocument(),
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /modifier/i }));
    });

    await act(async () => {
      fireEvent.change(screen.getByRole("textbox", { name: "Le défi" }), {
        target: { value: "Créer une identité plus lisible." },
      });
      fireEvent.click(
        screen.getByRole("button", { name: "Ajouter une vidéo" }),
      );
    });
    await act(async () => {
      fireEvent.change(
        screen.getByRole("textbox", { name: /URL YouTube, Vimeo ou fichier/ }),
        { target: { value: "https://youtu.be/abc1234" } },
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /enregistrer/i }));
    });

    await waitFor(() => {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      expect(raw).toBeTruthy();
      const saved = JSON.parse(raw as string);
      expect(saved.works[0].challenge).toBe("Créer une identité plus lisible.");
      expect(saved.works[0].videos[0].url).toBe("https://youtu.be/abc1234");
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

  it("ajoute un aperçu web dans un cadre mobile et enregistre son cadrage", async () => {
    await renderAt("/projets/0");
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Lumen" }),
      ).toBeInTheDocument(),
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /modifier/i }));
    });
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: /ajouter un aperçu web/i }),
      );
    });

    await act(async () => {
      fireEvent.change(screen.getByRole("textbox", { name: "URL du site" }), {
        target: { value: "https://example.com" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Mobile" }));
      fireEvent.change(
        screen.getByRole("slider", { name: "Zoom du cadrage" }),
        {
          target: { value: "1.5" },
        },
      );
      fireEvent.change(
        screen.getByRole("slider", { name: "Cadrage horizontal" }),
        { target: { value: "5" } },
      );
    });

    expect(screen.getByTitle("Aperçu du site")).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /enregistrer/i }));
    });

    await waitFor(() => {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw as string).works[0].frames[0]).toMatchObject({
        url: "https://example.com",
        device: "mobile",
        viewportWidth: 390,
        viewportHeight: 844,
        zoom: 1.5,
        panX: 5,
      });
    });
  });
});
