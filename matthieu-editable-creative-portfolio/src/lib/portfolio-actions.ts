import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isOwnerEmail, isVerifiedOwner } from "@/lib/owner";
import type { Data } from "@/lib/portfolio";

const MAX_PORTFOLIO_BYTES = 8 * 1024 * 1024;

function validatePortfolioPayload(value: unknown): Data {
  if (
    !value ||
    typeof value !== "object" ||
    !Array.isArray((value as Data).works)
  ) {
    throw new Error("INVALID_PORTFOLIO");
  }

  const serialized = JSON.stringify(value);
  if (new TextEncoder().encode(serialized).byteLength > MAX_PORTFOLIO_BYTES) {
    throw new Error("PORTFOLIO_TOO_LARGE");
  }
  return value as Data;
}

/**
 * Écrit le portfolio depuis le Worker après validation du JWT et de l'identité
 * propriétaire côté serveur. La clé service-role reste strictement serveur.
 */
export const savePortfolioOnServer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(validatePortfolioPayload)
  .handler(async ({ data, context }) => {
    const claims = context.claims as {
      email?: string;
      email_verified?: boolean;
    };
    if (!isOwnerEmail(claims.email) || claims.email_verified === false) {
      throw new Error("OWNER_ACCESS_DENIED");
    }

    const { supabaseAdmin } =
      await import("@/integrations/supabase/client.server");
    const { data: userResult, error: userError } =
      await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (userError || !isVerifiedOwner(userResult.user)) {
      throw new Error("OWNER_ACCESS_DENIED");
    }

    const { data: updated, error } = await supabaseAdmin
      .from("portfolio")
      .update({
        content: data as never,
        owner_id: context.userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[portfolio] Server-side save failed:", error.message);
      throw new Error("CLOUD_WRITE_FAILED");
    }
    if (!updated) throw new Error("PORTFOLIO_ROW_MISSING");

    return { ok: true as const };
  });
