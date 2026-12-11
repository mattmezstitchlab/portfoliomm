import { Link } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEditor } from "@/components/editor/editor-context-store";
import { useCanEdit, useSession } from "@/lib/portfolio";

/**
 * Entrée de l'éditeur, discrète dans l'en-tête du site : elle ne s'affiche
 * qu'au propriétaire (ou à tout le monde quand le site est en mode local).
 */
export function EditBar() {
  const { editing, startEditing, mode, cloudError } = useEditor();
  const session = useSession();
  const canEdit = useCanEdit();

  if (editing) return null;

  if (mode === "cloud" && !session) {
    return (
      <Link
        to="/connexion"
        className="inline-flex items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        title="Se connecter pour modifier le portfolio"
      >
        <Pencil className="h-3 w-3" />
        <span className="hidden sm:inline">Modifier</span>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      {cloudError && (
        <span
          role="status"
          title={cloudError}
          className="max-w-[110px] truncate rounded-full bg-amber-100 px-2 py-1 text-[10px] text-amber-900 sm:max-w-none sm:text-xs"
        >
          Cloud indisponible · copie locale
        </span>
      )}
      {canEdit ? (
        <button
          type="button"
          onClick={startEditing}
          aria-label="Modifier"
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Pencil className="h-3 w-3" />
          <span className="site-edit-label">Modifier</span>
        </button>
      ) : (
        <span className="text-muted-foreground">Lecture seule</span>
      )}
      {session && (
        <button
          type="button"
          onClick={() => void supabase.auth.signOut()}
          className="text-muted-foreground hover:text-foreground"
        >
          Déconnexion
        </button>
      )}
    </div>
  );
}
