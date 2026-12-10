import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isVerifiedOwner, OWNER_EMAIL } from "@/lib/owner";
import { storageMode } from "@/lib/portfolio";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Connexion — Matthieu Laurent Lecointre" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const cloud = storageMode() === "cloud";

  useEffect(() => {
    if (!cloud) return;
    let disposed = false;
    let processedUserId: string | null = null;

    const acceptOwner = (session: Session | null) => {
      if (!session || disposed || processedUserId === session.user.id) return;
      processedUserId = session.user.id;
      if (isVerifiedOwner(session.user)) {
        void nav({ to: "/" });
        return;
      }

      void supabase.auth.signOut().then(
        () => {
          if (!disposed) {
            setError(
              `Ce compte Google n’est pas autorisé. Utilisez ${OWNER_EMAIL}.`,
            );
          }
        },
        () => {
          if (!disposed) {
            setError(
              `Ce compte Google n’est pas autorisé. Utilisez ${OWNER_EMAIL}.`,
            );
          }
        },
      );
    };

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      acceptOwner(session);
    });
    void supabase.auth
      .getSession()
      .then(({ data: sessionData }) => acceptOwner(sessionData.session))
      .catch(() => {
        if (!disposed)
          setError("Impossible de vérifier la session. Réessayez.");
      });

    return () => {
      disposed = true;
      data.subscription.unsubscribe();
    };
  }, [cloud, nav]);

  const signInWithGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/connexion`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (authError) throw authError;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "La connexion Google n’a pas pu démarrer.",
      );
      setBusy(false);
    }
  };

  const signInWithPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: OWNER_EMAIL,
        password,
      });
      if (authError) throw authError;
      setPassword("");
    } catch {
      setError("Adresse ou mot de passe incorrect.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 font-sans">
      <div className="w-full max-w-sm space-y-5">
        <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
          Espace propriétaire
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">Connexion</h1>
        <p className="text-sm text-muted-foreground">
          {cloud
            ? `Connectez-vous avec le compte Google propriétaire (${OWNER_EMAIL}).`
            : "Le stockage partagé n’est pas configuré. L’édition est disponible dans ce navigateur uniquement."}
        </p>

        {cloud ? (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => void signInWithGoogle()}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-wait disabled:opacity-60"
            >
              <GoogleMark />
              {busy ? "Redirection vers Google…" : "Continuer avec Google"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <details className="rounded-lg border border-border p-3">
              <summary className="cursor-pointer text-xs text-muted-foreground">
                Ou utiliser un mot de passe
              </summary>
              <form
                onSubmit={(event) => void signInWithPassword(event)}
                className="mt-4 space-y-3"
              >
                <p className="text-xs text-muted-foreground">{OWNER_EMAIL}</p>
                <label className="block">
                  <span className="sr-only">Mot de passe propriétaire</span>
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Mot de passe"
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-60"
                >
                  {busy ? "Connexion…" : "Se connecter"}
                </button>
              </form>
            </details>
            <Link
              to="/mot-de-passe"
              className="block text-center text-xs text-muted-foreground underline underline-offset-4"
            >
              Mot de passe oublié ?
            </Link>
          </>
        ) : (
          <Link
            to="/"
            className="inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Retour au portfolio et modifier
          </Link>
        )}
      </div>
      <Link to="/" className="text-xs text-muted-foreground underline">
        ← Retour au portfolio
      </Link>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.9 1.3-4.2 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 27.9a12 12 0 0 1 0-7.7V15H5.9a20 20 0 0 0 0 17.9l6.9-5Z"
      />
      <path
        fill="#EA4335"
        d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.8 6-8.3 11.2-8.3Z"
      />
    </svg>
  );
}
