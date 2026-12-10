import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/connexion")({
  head: () => ({ meta: [{ title: "Connexion — Matthieu Laurent Lecointre" }, { name: "robots", content: "noindex" }] }),
  component: Login,
});

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const { error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    if (error) return setErr(error.message);
    nav({ to: "/" });
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 font-sans">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight">{mode === "in" ? "Connexion" : "Créer le compte"}</h1>
        <p className="text-sm text-muted-foreground">Espace réservé au propriétaire du portfolio.</p>
        <input aria-label="E-mail" type="email" required placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border-b bg-transparent py-2 outline-hidden" />
        <input aria-label="Mot de passe" type="password" required minLength={8} placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border-b bg-transparent py-2 outline-hidden" />
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button className="w-full rounded-full bg-primary py-2 text-primary-foreground">{mode === "in" ? "Se connecter" : "Créer le compte"}</button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-xs text-muted-foreground underline">
          {mode === "in" ? "Première fois ? Créer le compte" : "Déjà un compte ? Se connecter"}
        </button>
      </form>
    </div>
  );
}
