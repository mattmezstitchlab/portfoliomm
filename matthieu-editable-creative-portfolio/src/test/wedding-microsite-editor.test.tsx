import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
