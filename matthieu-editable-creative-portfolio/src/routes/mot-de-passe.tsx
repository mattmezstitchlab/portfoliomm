import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isVerifiedOwner, OWNER_EMAIL } from "@/lib/owner";
import { storageMode } from "@/lib/portfolio";

export const Route = createFileRoute("/mot-de-passe")({
  head: () => ({
    meta: [
      { title: "Réinitialiser le mot de passe — Portfolio" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PasswordRecovery,
});

function PasswordRecovery() {
  const cloud = storageMode() === "cloud";
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cloud) return;
    let disposed = false;
    const isRecoveryLink = () => {
      const hashType = new URLSearchParams(
        window.location.hash.replace(/^#/, ""),
      ).get("type");
      return (
        hashType === "recovery" ||
        new URLSearchParams(window.location.search).has("code")
      );
    };

    const handleRecovery = (session: Session | null, force = false) => {
      if (disposed || (!force && !isRecoveryLink())) return;
      if (isVerifiedOwner(session?.user)) {
        setRecoveryReady(true);
      } else if (session) {
        setError(
          `Ce lien n’appartient pas au compte propriétaire (${OWNER_EMAIL}).`,
        );
        window.setTimeout(() => void supabase.auth.signOut(), 0);
      }
    };

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        handleRecovery(session, true);
      } else if (isRecoveryLink()) {
        handleRecovery(session);
      }
    });
    void supabase.auth
      .getSession()
      .then(({ data: sessionData }) => handleRecovery(sessionData.session))
      .catch(() => {
        if (!disposed)
          setError("Impossible de vérifier ce lien. Demandez-en un nouveau.");
      });

    return () => {
      disposed = true;
      data.subscription.unsubscribe();
    };
  }, [cloud]);

  const requestRecovery = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { error: requestError } = await supabase.auth.resetPasswordForEmail(
        OWNER_EMAIL,
        { redirectTo: `${window.location.origin}/mot-de-passe` },
      );
      if (requestError) throw requestError;
      setEmailSent(true);
      setMessage(
        `Si le compte ${OWNER_EMAIL} peut recevoir un lien de réinitialisation, un e-mail vient d’être envoyé. Vérifiez aussi les courriers indésirables.`,
      );
    } catch {
      setError(
        "L’envoi a échoué. Vérifiez la configuration e-mail Supabase puis réessayez.",
      );
    } finally {
      setBusy(false);
    }
  };

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password.length < 12) {
      setError("Choisissez un mot de passe d’au moins 12 caractères.");
      return;
    }
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setBusy(true);
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !isVerifiedOwner(data.session?.user)) {
        throw new Error("OWNER_ACCESS_DENIED");
      }
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setPassword("");
      setConfirmation("");
      setMessage("Mot de passe mis à jour. Vous pouvez revenir au portfolio.");
      setRecoveryReady(false);
      window.history.replaceState({}, document.title, "/mot-de-passe");
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === "OWNER_ACCESS_DENIED"
          ? `La session de récupération n’est pas celle de ${OWNER_EMAIL}. Demandez un nouveau lien.`
          : cause instanceof Error
            ? cause.message
            : "La mise à jour du mot de passe a échoué.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-12 font-sans text-foreground">
      <div className="w-full max-w-md space-y-6">
        <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
          Espace propriétaire
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          {recoveryReady ? "Nouveau mot de passe" : "Récupérer l’accès"}
        </h1>

        {!cloud ? (
          <p className="text-sm text-muted-foreground">
            La récupération nécessite le stockage Supabase partagé, qui n’est
            pas configuré sur cette version.
          </p>
        ) : recoveryReady ? (
          <form
            onSubmit={(event) => void updatePassword(event)}
            className="space-y-4"
          >
            <label className="block text-sm">
              <span className="mb-1.5 block text-muted-foreground">
                Nouveau mot de passe
              </span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 outline-hidden focus:border-foreground"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-muted-foreground">
                Confirmer le mot de passe
              </span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 outline-hidden focus:border-foreground"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {busy ? "Mise à jour…" : "Enregistrer le nouveau mot de passe"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(event) => void requestRecovery(event)}
            className="space-y-4"
          >
            <p className="text-sm text-muted-foreground">
              Un lien sera envoyé à l’adresse propriétaire, sans révéler si un
              compte existe.
            </p>
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
              {OWNER_EMAIL}
            </div>
            <button
              type="submit"
              disabled={busy || emailSent}
              className="w-full rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {busy
                ? "Envoi…"
                : emailSent
                  ? "Lien envoyé"
                  : "Envoyer un lien de récupération"}
            </button>
          </form>
        )}

        {message && (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
            {message}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </div>
      <Link to="/connexion" className="text-xs text-muted-foreground underline">
        ← Retour à la connexion
      </Link>
    </main>
  );
}
