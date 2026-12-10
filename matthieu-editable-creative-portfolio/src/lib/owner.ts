/** Adresse autorisée à administrer le portfolio dans la connexion cloud. */
export const OWNER_EMAIL = "matthieu.lecointre@gmail.com";

export function isOwnerEmail(email: string | null | undefined): boolean {
  return (
    typeof email === "string" && email.trim().toLowerCase() === OWNER_EMAIL
  );
}

export function isVerifiedOwner(
  user:
    | {
        email?: string | null;
        email_confirmed_at?: string | null;
      }
    | null
    | undefined,
): boolean {
  return isOwnerEmail(user?.email) && Boolean(user?.email_confirmed_at);
}
