import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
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

type Mode = "in" | "up" | "reset";

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<Mode>("in");
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const cloud = storageMode() === "cloud";

  // Déjà connecté ? On renvoie directement sur le portfolio en mode édition.
  useEffect(() => {
    if (!cloud) return;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (data.session) nav({ to: "/" });
      })
      .catch(() => undefined);
  }, [cloud, nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfo("");
    setBusy(true);
    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setInfo("Un e-mail de réinitialisation vient d'être envoyé.");
        return;
      }
      const { error, data } =
        mode === "in"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: window.location.origin },
            });
      if (error) throw error;
      if (mode === "up" && !data.session) {
        setInfo(
          "Compte créé. Vérifiez votre boîte mail pour confirmer, puis connectez-vous.",
        );
        setMode("in");
        return;
      }
      nav({ to: "/" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Une erreur est survenue");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 font-sans">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
          Espace propriétaire
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          {mode === "in"
            ? "Connexion"
            : mode === "up"
              ? "Créer le compte"
              : "Mot de passe oublié"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {cloud
            ? "Seul le propriétaire du portfolio peut modifier le contenu en ligne."
            : "Connexion cloud indisponible : le site est en mode navigateur, l'édition est accessible directement depuis l'en-tête du portfolio."}
        </p>

        {!cloud ? (
          <Link
            to="/"
            className="inline-block rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Retour au portfolio et modifier
          </Link>
        ) : (
          <>
            <input
              aria-label="E-mail"
              type="email"
              required
              autoComplete="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-b bg-transparent py-2 outline-hidden"
            />
            {mode !== "reset" && (
              <input
                aria-label="Mot de passe"
                type="password"
                required
                minLength={8}
                autoComplete={
                  mode === "in" ? "current-password" : "new-password"
                }
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-b bg-transparent py-2 outline-hidden"
              />
            )}
            {err && <p className="text-sm text-destructive">{err}</p>}
            {info && <p className="text-sm text-muted-foreground">{info}</p>}
            <button
              disabled={busy}
              className="w-full rounded-full bg-primary py-2 text-primary-foreground disabled:opacity-60"
            >
              {busy
                ? "…"
                : mode === "in"
                  ? "Se connecter"
                  : mode === "up"
                    ? "Créer le compte"
                    : "Envoyer le lien"}
            </button>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => setMode(mode === "in" ? "up" : "in")}
                className="underline"
              >
                {mode === "in"
                  ? "Première fois ? Créer le compte"
                  : "Déjà un compte ? Se connecter"}
              </button>
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="underline"
              >
                Mot de passe oublié
              </button>
            </div>
          </>
        )}
      </form>
      <Link to="/" className="text-xs text-muted-foreground underline">
        ← Retour au portfolio
      </Link>
    </div>
  );
}
