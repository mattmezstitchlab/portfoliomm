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
    expect(
      screen.getByRole("heading", { name: /Votre histoire,/ }),
    ).toBeInTheDocument(),
  );
}

describe("Éditeur du portfolio (mode navigateur)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("ne présente plus l’éditeur du portfolio sur l’accueil public", async () => {
    await renderHome();
    expect(
      screen.queryByRole("button", { name: /^modifier$/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Des outils pensés/ }),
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

  it("affiche les collections et les projets sur mesure sans les anciens exemples", async () => {
    await renderHome();
    expect(
      screen.getByRole("heading", { name: /AIME WEDDING — collections/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Découvrir la collection Jardin" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Découvrir la collection Minimaliste",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Autres travaux")).not.toBeInTheDocument();
    expect(screen.queryByText("Lumen")).not.toBeInTheDocument();
  });

  it("relit l’adresse de contact sauvegardée sans afficher les anciens projets", async () => {
    window.localStorage.setItem(
      LOCAL_KEY,
      JSON.stringify({
        email: "bonjour@example.fr",
        works: [{ title: "Seul projet", category: "X", year: "2020" }],
      }),
    );
    await renderHome();
    fireEvent.click(
      screen.getByRole("button", { name: /Parler de mon projet/ }),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText("Seul projet")).not.toBeInTheDocument();
    expect(
      JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "{}").works[0].title,
    ).toBe("Seul projet");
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
