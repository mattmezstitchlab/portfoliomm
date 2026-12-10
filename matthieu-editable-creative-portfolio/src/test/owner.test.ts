import { describe, expect, it } from "vitest";
import { isOwnerEmail, isVerifiedOwner, OWNER_EMAIL } from "@/lib/owner";

describe("Compte propriétaire", () => {
  it("compare l’adresse sans tenir compte de la casse ou des espaces", () => {
    expect(isOwnerEmail(` ${OWNER_EMAIL.toUpperCase()} `)).toBe(true);
    expect(isOwnerEmail("autre@example.com")).toBe(false);
    expect(isOwnerEmail(undefined)).toBe(false);
  });

  it("n’autorise un compte cloud que si son adresse est confirmée", () => {
    expect(
      isVerifiedOwner({ email: OWNER_EMAIL, email_confirmed_at: "2026-01-01" }),
    ).toBe(true);
    expect(
      isVerifiedOwner({ email: OWNER_EMAIL, email_confirmed_at: null }),
    ).toBe(false);
  });
});
