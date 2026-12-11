import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { WeddingMicrositeEditor } from "@/components/wedding/WeddingMicrositeEditor";
import { WEDDING_MICROSITE_STORAGE_KEY } from "@/lib/wedding-microsite";
import {
  calculateWeddingTimeline,
  createDefaultWeddingPlan,
} from "@/lib/wedding-timeline";

beforeEach(() => {
  window.localStorage.clear();
});

describe("éditeur de mini-site RSVP", () => {
  it("permet de modifier le contenu sur place et conserve les changements", async () => {
    function Harness() {
      const [plan, setPlan] = useState(createDefaultWeddingPlan);
      return (
        <WeddingMicrositeEditor
          plan={plan}
          timeline={calculateWeddingTimeline(plan)}
          onImportPlan={setPlan}
          onUpdatePlan={(patch) =>
            setPlan((current) => ({ ...current, ...patch }))
          }
        />
      );
    }
    render(<Harness />);
    expect(screen.getByLabelText("Aperçu sur tablette")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "RSVP" })).toHaveAttribute(
      "href",
      "#rsvp-preview",
    );
    fireEvent.click(screen.getByRole("button", { name: "Modifier sur place" }));
    const preview = within(
      screen.getByRole("article", { name: "Aperçu du mini-site RSVP" }),
    );
    fireEvent.change(
      preview.getByLabelText("Modifier les prénoms dans l’aperçu"),
      { target: { value: "Lou & Sam" } },
    );
    fireEvent.change(
      preview.getByLabelText("Modifier la phrase d’accueil dans l’aperçu"),
      { target: { value: "Bienvenue chez nous" } },
    );
    fireEvent.change(preview.getByLabelText("Modifier le lieu dans l’aperçu"), {
      target: { value: "Lille" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Voir comme un invité" }),
    );
    expect(preview.getByText("Lou & Sam")).toBeInTheDocument();
    expect(preview.getByText("Bienvenue chez nous")).toBeInTheDocument();
    expect(preview.getAllByText("Lille").length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(
        window.localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY),
      ).toContain("Bienvenue chez nous"),
    );
  });

  it("change de collection sans perdre le contenu du brouillon", async () => {
    const plan = createDefaultWeddingPlan();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <WeddingMicrositeEditor
        plan={plan}
        timeline={calculateWeddingTimeline(plan)}
        onImportPlan={() => {}}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Réglages & faire-part" }),
    );
    fireEvent.change(screen.getByLabelText("Phrase d’accueil"), {
      target: { value: "Notre journée" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Jardin" }));
    expect(
      screen.getByRole("article", { name: "Aperçu du mini-site RSVP" }),
    ).toHaveClass("collection-jardin");
    expect(screen.getByLabelText("Phrase d’accueil")).toHaveValue(
      "Notre journée",
    );
    await waitFor(() => {
      const saved = JSON.parse(
        window.localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY) || "{}",
      );
      expect(saved.collectionStyle).toBe("jardin");
      expect(saved.introduction).toBe("Notre journée");
      expect(saved.invitationAppearance.sealStyle).toBe("botanique");
    });
    confirm.mockRestore();
  });

  it("garde les notes d’organisation dans l’éditeur et masque les moments privés en vue invité", () => {
    function Harness() {
      const [plan, setPlan] = useState(createDefaultWeddingPlan);
      return (
        <WeddingMicrositeEditor
          plan={plan}
          timeline={calculateWeddingTimeline(plan)}
          onImportPlan={setPlan}
          onUpdateMoment={(id, patch) =>
            setPlan((current) => ({
              ...current,
              moments: current.moments.map((moment) =>
                moment.id === id ? { ...moment, ...patch } : moment,
              ),
            }))
          }
        />
      );
    }
    render(<Harness />);
    const preview = within(
      screen.getByRole("article", { name: "Aperçu du mini-site RSVP" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Modifier sur place" }));
    fireEvent.click(
      preview.getByLabelText(/Visible par les invités — Cocktail/),
    );
    const note = preview.getByLabelText(/Notes privées — Cocktail/);
    fireEvent.change(note, { target: { value: "Appeler le traiteur" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Voir comme un invité" }),
    );
    expect(
      preview.queryByText("Cocktail / vin d’honneur"),
    ).not.toBeInTheDocument();
    expect(preview.queryByText("Appeler le traiteur")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Modifier sur place" }));
    expect(preview.getByLabelText(/Notes privées — Cocktail/)).toHaveValue(
      "Appeler le traiteur",
    );
  });

  it("ajoute une vidéo de la bibliothèque à la galerie en direct", async () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = "Camille & Alex";
    render(
      <WeddingMicrositeEditor
        plan={plan}
        timeline={calculateWeddingTimeline(plan)}
        onImportPlan={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Réglages & faire-part" }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Bibliothèque/ }));
    fireEvent.click(screen.getByRole("button", { name: "Vidéos" }));
    expect(screen.getByText("Portrait de mariage")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Ajouter « Portrait de mariage » à la galerie",
      }),
    );

    await waitFor(() => {
      expect(
        document.querySelector('video[aria-label="Portrait de mariage"]'),
      ).toBeInTheDocument();
    });
    expect(
      window.localStorage.getItem(WEDDING_MICROSITE_STORAGE_KEY),
    ).toContain("byaime-video-portrait");
  });

  it("prépare un lien e-mail RSVP sans envoyer ni enregistrer la réponse", async () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = "Camille & Alex";
    const onImportPlan = vi.fn();
    render(
      <WeddingMicrositeEditor
        plan={plan}
        timeline={calculateWeddingTimeline(plan)}
        onImportPlan={onImportPlan}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Réglages & faire-part" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "RSVP" }));
    fireEvent.change(
      screen.getByLabelText("E-mail des mariés pour recevoir les réponses"),
      { target: { value: "camille@example.fr" } },
    );
    fireEvent.change(screen.getByLabelText("Votre nom"), {
      target: { value: "Léa Martin" },
    });
    fireEvent.click(screen.getByLabelText("Oui, avec joie"));
    fireEvent.click(
      screen.getByRole("button", { name: "Préparer ma réponse par e-mail" }),
    );

    const emailLink = await screen.findByRole("link", {
      name: "Ouvrir votre messagerie",
    });
    expect(emailLink.getAttribute("href")).toMatch(
      /^mailto:camille@example\.fr\?/,
    );
    expect(
      screen.getByText(/La réponse est prête à être envoyée/),
    ).toBeInTheDocument();
    expect(onImportPlan).not.toHaveBeenCalled();
  });
});
