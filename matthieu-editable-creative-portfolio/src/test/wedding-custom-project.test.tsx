import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WeddingCustomProject } from "@/components/wedding/WeddingCustomProject";

describe("demande de création sur mesure", () => {
  it("prépare un e-mail avec les besoins sans envoyer automatiquement", () => {
    render(<WeddingCustomProject email="studio@example.fr" />);
    fireEvent.click(
      screen.getByRole("button", { name: "Parler de mon projet" }),
    );
    fireEvent.change(screen.getByLabelText("Votre nom *"), {
      target: { value: "Lou & Sam" },
    });
    fireEvent.change(screen.getByLabelText("Votre e-mail *"), {
      target: { value: "lou@example.fr" },
    });
    fireEvent.click(screen.getByLabelText("Mini-site de mariage"));
    fireEvent.change(screen.getByLabelText("Parlez-moi de votre projet *"), {
      target: { value: "Un mini-site à Lille" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Préparer ma demande" }),
    );
    const href = screen
      .getByRole("link", { name: /Ouvrir ma messagerie/ })
      .getAttribute("href")!;
    expect(decodeURIComponent(href)).toContain("mailto:studio@example.fr");
    expect(decodeURIComponent(href)).toContain("Lou & Sam");
    expect(decodeURIComponent(href)).toContain("lou@example.fr");
    expect(decodeURIComponent(href)).toContain("Mini-site de mariage");
    expect(decodeURIComponent(href)).toContain("Un mini-site à Lille");
    fireEvent.change(screen.getByLabelText("Votre nom *"), {
      target: { value: "Lou" },
    });
    expect(
      screen.queryByRole("link", { name: /Ouvrir ma messagerie/ }),
    ).not.toBeInTheDocument();
  });
  it("bloque la préparation lorsque l’adresse de destination est absente", () => {
    render(<WeddingCustomProject email="" />);
    fireEvent.click(
      screen.getByRole("button", { name: "Parler de mon projet" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("adresse de contact");
    expect(
      screen.getByRole("button", { name: "Préparer ma demande" }),
    ).toBeDisabled();
  });
});
