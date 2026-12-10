import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCanEdit, useSession } from "@/lib/portfolio";

export function EditBar({ edit, setEdit, onSave }: { edit: boolean; setEdit: (b: boolean) => void; onSave: () => Promise<void> }) {
  const session = useSession();
  const canEdit = useCanEdit();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  if (!session) return <Link to="/connexion" className="text-xs text-muted-foreground hover:text-foreground">Connexion</Link>;
  return (
    <div className="flex items-center gap-2 text-xs">
      {msg && <span className="text-muted-foreground">{msg}</span>}
      {canEdit && (edit ? (
        <>
          <button onClick={() => setEdit(false)} className="rounded-full border px-3 py-1">Annuler</button>
          <button disabled={saving} onClick={async () => { setSaving(true); try { await onSave(); setEdit(false); setMsg("Enregistré"); } catch { setMsg("Échec de l'enregistrement"); } setSaving(false); }} className="rounded-full bg-primary px-3 py-1 text-primary-foreground">{saving ? "…" : "Enregistrer"}</button>
        </>
      ) : <button onClick={() => { setMsg(""); setEdit(true); }} className="rounded-full bg-primary px-3 py-1 text-primary-foreground">Modifier</button>)}
      <button onClick={() => supabase.auth.signOut()} className="text-muted-foreground hover:text-foreground">Déconnexion</button>
    </div>
  );
}
