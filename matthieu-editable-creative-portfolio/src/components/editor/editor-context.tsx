import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT,
  emptyWork,
  portfolioKey,
  usePortfolio,
  useSave,
  type Data,
  type LinkItem,
  type StorageMode,
  type Work,
} from "@/lib/portfolio";
import { useQueryClient } from "@tanstack/react-query";

type EditorContextValue = {
  mode: StorageMode;
  cloudError: string | null;
  content: Data;
  edit: boolean;
  dirty: boolean;
  saving: boolean;
  status: string;
  error: string;
  set: <K extends keyof Data>(key: K, value: Data[K]) => void;
  setWork: (index: number, patch: Partial<Work>) => void;
  addWork: () => void;
  removeWork: (index: number) => void;
  moveWork: (index: number, direction: -1 | 1) => void;
  setLink: (index: number, patch: Partial<LinkItem>) => void;
  addLink: () => void;
  removeLink: (index: number) => void;
  startEditing: () => void;
  cancelEditing: () => void;
  save: () => Promise<void>;
  importContent: (raw: unknown) => void;
  reportError: (message: string) => void;
  clearStatus: () => void;
};

const EditorContext = createContext<EditorContextValue | null>(null);

export function PortfolioEditorProvider({ children }: { children: ReactNode }) {
  const q = usePortfolio();
  const saveContent = useSave();
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Data | null>(null);
  const [edit, setEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const savedDraft = useRef<Data | null>(null);

  const stored = q.data?.content ?? DEFAULT;
  const content = draft ?? stored;

  const dirty = useMemo(() => {
    if (!edit || !draft) return false;
    return (
      JSON.stringify(draft) !== JSON.stringify(savedDraft.current ?? stored)
    );
  }, [edit, draft, stored]);

  const startEditing = useCallback(() => {
    setError("");
    setStatus("");
    const base =
      qc.getQueryData<{ content: Data }>([
        ...portfolioKey,
        q.data?.mode ?? "local",
      ])?.content ??
      q.data?.content ??
      DEFAULT;
    savedDraft.current = base;
    setDraft(base);
    setEdit(true);
  }, [qc, q.data]);

  const cancelEditing = useCallback(() => {
    setDraft(null);
    setEdit(false);
    setError("");
    setStatus("");
  }, []);

  const save = useCallback(async () => {
    if (!draft) return;
    setSaving(true);
    setError("");
    setStatus("");
    try {
      await saveContent(draft);
      savedDraft.current = draft;
      setDraft(draft);
      setEdit(false);
      setStatus("Modifications enregistrées");
    } catch (e) {
      setError(
        e instanceof Error && /quota|exceeded/i.test(e.message)
          ? "Mémoire du navigateur pleine : utilisez des images plus légères."
          : e instanceof Error
            ? e.message
            : "Échec de l'enregistrement",
      );
    } finally {
      setSaving(false);
    }
  }, [draft, saveContent]);

  // Parcourir le site en mode édition ne doit pas perdre le travail en cours.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!edit || !dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [edit, dirty]);

  const update = useCallback((fn: (d: Data) => Data) => {
    setDraft((d) => (d ? fn(d) : d));
  }, []);

  const value = useMemo<EditorContextValue>(() => {
    const withDraft = (fn: (d: Data) => Data) => {
      if (edit) update(fn);
      else setDraft(fn(content));
    };
    return {
      mode: q.data?.mode ?? "local",
      cloudError: q.data?.cloudError ?? null,
      content,
      edit,
      dirty,
      saving,
      status,
      error,
      set: (key, v) => withDraft((d) => ({ ...d, [key]: v })),
      setWork: (index, patch) =>
        withDraft((d) => ({
          ...d,
          works: d.works.map((x, j) => (j === index ? { ...x, ...patch } : x)),
        })),
      addWork: () =>
        withDraft((d) => ({ ...d, works: [...d.works, emptyWork()] })),
      removeWork: (index) =>
        withDraft((d) => ({
          ...d,
          works: d.works.filter((_, j) => j !== index),
        })),
      moveWork: (index, direction) =>
        withDraft((d) => {
          const target = index + direction;
          if (target < 0 || target >= d.works.length) return d;
          const works = [...d.works];
          const [item] = works.splice(index, 1);
          works.splice(target, 0, item!);
          return { ...d, works };
        }),
      setLink: (index, patch) =>
        withDraft((d) => ({
          ...d,
          links: d.links.map((x, j) => (j === index ? { ...x, ...patch } : x)),
        })),
      addLink: () =>
        withDraft((d) => ({
          ...d,
          links: [...d.links, { label: "Nouveau lien", url: "https://" }],
        })),
      removeLink: (index) =>
        withDraft((d) => ({
          ...d,
          links: d.links.filter((_, j) => j !== index),
        })),
      startEditing,
      cancelEditing,
      save,
      clearStatus: () => {
        setStatus("");
        setError("");
      },
      reportError: (message) => setError(message),
      importContent: (raw) => {
        const incoming = (raw ?? {}) as Partial<Data>;
        if (
          !incoming ||
          typeof incoming !== "object" ||
          !Array.isArray(incoming.works)
        ) {
          setError("Ce fichier ne contient pas un portfolio valide.");
          return;
        }
        savedDraft.current =
          qc.getQueryData<{ content: Data }>([
            ...portfolioKey,
            q.data?.mode ?? "local",
          ])?.content ??
          q.data?.content ??
          DEFAULT;
        setDraft({ ...content, ...incoming });
        setEdit(true);
        setStatus("Contenu importé — vérifiez puis enregistrez.");
      },
    };
  }, [
    content,
    edit,
    dirty,
    saving,
    status,
    error,
    q.data,
    qc,
    startEditing,
    cancelEditing,
    save,
    update,
  ]);

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx)
    throw new Error(
      "useEditor doit être utilisé dans <PortfolioEditorProvider>",
    );
  return ctx;
}
