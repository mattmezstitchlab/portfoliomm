import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WeddingEnvelope } from "@/components/wedding/WeddingEnvelope";
import { DEFAULT_INVITATION_APPEARANCE } from "@/lib/wedding-microsite";
import { createDefaultWeddingPlan } from "@/lib/wedding-timeline";

describe("entrée par le faire-part", () => {
  it("permet de personnaliser l’enveloppe puis le faire-part sur place", () => {
    const onUpdatePlan = vi.fn();
    const onUpdateInvitation = vi.fn();
    render(
      <WeddingEnvelope
        plan={createDefaultWeddingPlan()}
        invitationText="Bonjour"
        envelopeColor="#d5cbbb"
        appearance={DEFAULT_INVITATION_APPEARANCE}
        onUpdatePlan={onUpdatePlan}
        onUpdateInvitation={onUpdateInvitation}
        saveMessage=""
        ready
        onContinue={vi.fn()}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Personnaliser l’enveloppe" }),
    );
    fireEvent.change(screen.getByLabelText("Prénoms des mariés"), {
      target: { value: "Lou & Sam" },
    });
    expect(onUpdatePlan).toHaveBeenCalledWith({ coupleNames: "Lou & Sam" });
    fireEvent.change(screen.getByLabelText("Couleur de l’enveloppe"), {
      target: { value: "#aaccee" },
    });
    expect(onUpdateInvitation).toHaveBeenCalledWith({
      envelopeColor: "#aaccee",
    });
    fireEvent.change(screen.getByLabelText("Style de l’enveloppe"), {
      target: { value: "diamant" },
    });
    expect(onUpdateInvitation).toHaveBeenCalledWith({
      invitationAppearance: {
        ...DEFAULT_INVITATION_APPEARANCE,
        envelopeStyle: "diamant",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l’enveloppe" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Modifier le faire-part" }),
    );
    fireEvent.change(screen.getByLabelText("Papier"), {
      target: { value: "kraft" },
    });
    expect(onUpdateInvitation).toHaveBeenCalledWith({
      invitationAppearance: {
        ...DEFAULT_INVITATION_APPEARANCE,
        paperStyle: "kraft",
      },
    });
    fireEvent.change(screen.getByLabelText("Texte du faire-part"), {
      target: { value: "Bienvenue" },
    });
    expect(onUpdateInvitation).toHaveBeenCalledWith({
      invitationText: "Bienvenue",
    });
    fireEvent.change(screen.getByLabelText("Lieu"), {
      target: { value: "Lille" },
    });
    expect(onUpdatePlan).toHaveBeenCalledWith({ venue: "Lille" });
  });

  it("ouvre l’enveloppe, affiche les informations du couple et donne accès au mini-site", () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = "Lou & Sam";
    plan.date = "2028-06-17";
    plan.venue = "Lille";
    const onContinue = vi.fn();
    render(
      <WeddingEnvelope
        plan={plan}
        invitationText="Venez célébrer avec nous"
        envelopeColor="#d5cbbb"
        appearance={DEFAULT_INVITATION_APPEARANCE}
        onUpdatePlan={vi.fn()}
        onUpdateInvitation={vi.fn()}
        saveMessage=""
        ready={true}
        onContinue={onContinue}
      />,
    );
    expect(
      screen.queryByText("Venez célébrer avec nous"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir l’enveloppe" }));
    expect(screen.getByRole("heading", { name: "Lou & Sam" })).toHaveFocus();
    expect(screen.getByText("Venez célébrer avec nous")).toBeInTheDocument();
    expect(screen.getByText("Lille")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Découvrir notre mini-site/ }),
    );
    expect(onContinue).toHaveBeenCalledOnce();
  });
});
