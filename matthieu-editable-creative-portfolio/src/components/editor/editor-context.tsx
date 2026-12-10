import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { EditorContext } from "@/components/editor/editor-context-store";
import type { EditorContextValue } from "@/components/editor/editor-context-store";
import {
  DEFAULT,
  emptyProjectVideo,
  emptyWebsiteFrame,
  emptyWork,
  mergeContent,
  portfolioKey,
  usePortfolio,
  useSave,
  uniqueSlug,
  type Data,
  type LinkItem,
  type StorageMode,
  type ProjectVideo,
  type WebsiteFrame,
  type Work,
} from "@/lib/portfolio";

type DraftHistory = {
  draft: Data | null;
  past: Data[];
  future: Data[];
};

const MAX_HISTORY = 50;
const EMPTY_HISTORY: DraftHistory = { draft: null, past: [], future: [] };

export function PortfolioEditorProvider({ children }: { children: ReactNode }) {
  const q = usePortfolio();
  const saveContent = useSave();
  const qc = useQueryClient();
  const router = useRouter();
  const [history, setHistory] = useState<DraftHistory>(EMPTY_HISTORY);
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const savedDraft = useRef<Data | null>(null);

  const stored = q.data?.content ?? DEFAULT;
  const draft = history.draft;
  const content = draft ?? stored;
  const edit = editing && !preview;

  const dirty = useMemo(() => {
    if (!editing || !draft) return false;
    return (
      JSON.stringify(draft) !== JSON.stringify(savedDraft.current ?? stored)
    );
  }, [editing, draft, stored]);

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
    setHistory({ draft: base, past: [], future: [] });
    setEditing(true);
    setPreview(false);
  }, [qc, q.data]);

  const cancelEditing = useCallback(() => {
    setHistory(EMPTY_HISTORY);
    setEditing(false);
    setPreview(false);
    setError("");
    setStatus("");
  }, []);

  const updateDraft = useCallback((fn: (value: Data) => Data) => {
    setHistory((current) => {
      if (!current.draft) return current;
      const next = fn(current.draft);
      if (next === current.draft) return current;
      return {
        draft: next,
        past: [...current.past, current.draft].slice(-MAX_HISTORY),
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((current) => {
      if (!editing || !current.draft || current.past.length === 0)
        return current;
      const previous = current.past[current.past.length - 1]!;
      return {
        draft: previous,
        past: current.past.slice(0, -1),
        future: [current.draft, ...current.future].slice(0, MAX_HISTORY),
      };
    });
  }, [editing]);

  const redo = useCallback(() => {
    setHistory((current) => {
      if (!editing || !current.draft || current.future.length === 0)
        return current;
      const next = current.future[0]!;
      return {
        draft: next,
        past: [...current.past, current.draft].slice(-MAX_HISTORY),
        future: current.future.slice(1),
      };
    });
  }, [editing]);

  const save = useCallback(async () => {
    if (!draft) return;
    setSaving(true);
    setError("");
    setStatus("");
    try {
      const result = await saveContent(draft);
      await router.invalidate();
      savedDraft.current = draft;
      setHistory({ draft, past: [], future: [] });
      setEditing(false);
      setPreview(false);
      setStatus(
        result.warning ??
          (result.mode === "cloud"
            ? "Modifications partagées enregistrées"
            : "Modifications enregistrées dans ce navigateur"),
      );
    } catch (cause) {
      setError(
        cause instanceof Error && /quota|exceeded|pleine/i.test(cause.message)
          ? "Mémoire du navigateur pleine : utilisez des images plus légères."
          : cause instanceof Error
            ? cause.message
            : "Échec de l'enregistrement",
      );
    } finally {
      setSaving(false);
    }
  }, [draft, router, saveContent]);

  // Parcourir le site en mode édition ne doit pas perdre le travail en cours.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!editing || !dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [editing, dirty]);

  const value = useMemo<EditorContextValue>(() => {
    const withDraft = (fn: (value: Data) => Data) => {
      if (editing) updateDraft(fn);
    };
    return {
      mode: q.data?.mode ?? "local",
      cloudError: q.data?.cloudError ?? null,
      content,
      edit,
      editing,
      preview,
      dirty,
      saving,
      status,
      error,
      canUndo: editing && history.past.length > 0,
      canRedo: editing && history.future.length > 0,
      set: (key, nextValue) =>
        withDraft((value) => ({ ...value, [key]: nextValue })),
      setWork: (index, patch) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, workIndex) =>
            workIndex === index ? { ...work, ...patch } : work,
          ),
        })),
      addFrame: (workIndex) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? { ...work, frames: [...work.frames, emptyWebsiteFrame()] }
              : work,
          ),
        })),
      setFrame: (workIndex, frameIndex, patch) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? {
                  ...work,
                  frames: work.frames.map((frame, frameNumber) =>
                    frameNumber === frameIndex ? { ...frame, ...patch } : frame,
                  ),
                }
              : work,
          ),
        })),
      removeFrame: (workIndex, frameIndex) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? {
                  ...work,
                  frames: work.frames.filter(
                    (_frame, frameNumber) => frameNumber !== frameIndex,
                  ),
                }
              : work,
          ),
        })),
      addVideo: (workIndex) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? { ...work, videos: [...work.videos, emptyProjectVideo()] }
              : work,
          ),
        })),
      setVideo: (workIndex, videoIndex, patch) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? {
                  ...work,
                  videos: work.videos.map((video, videoNumber) =>
                    videoNumber === videoIndex ? { ...video, ...patch } : video,
                  ),
                }
              : work,
          ),
        })),
      removeVideo: (workIndex, videoIndex) =>
        withDraft((value) => ({
          ...value,
          works: value.works.map((work, index) =>
            index === workIndex
              ? {
                  ...work,
                  videos: work.videos.filter(
                    (_video, videoNumber) => videoNumber !== videoIndex,
                  ),
                }
              : work,
          ),
        })),
      addWork: () =>
        withDraft((value) => {
          const work = emptyWork();
          const slug = uniqueSlug(
            work.title,
            value.works.map((existing) => existing.slug),
          );
          return { ...value, works: [...value.works, { ...work, slug }] };
        }),
      removeWork: (index) =>
        withDraft((value) => ({
          ...value,
          works: value.works.filter((_, workIndex) => workIndex !== index),
        })),
      moveWork: (index, direction) =>
        withDraft((value) => {
          const target = index + direction;
          if (target < 0 || target >= value.works.length) return value;
          const works = [...value.works];
          const [item] = works.splice(index, 1);
          works.splice(target, 0, item!);
          return { ...value, works };
        }),
      setLink: (index, patch) =>
        withDraft((value) => ({
          ...value,
          links: value.links.map((link, linkIndex) =>
            linkIndex === index ? { ...link, ...patch } : link,
          ),
        })),
      addLink: () =>
        withDraft((value) => ({
          ...value,
          links: [...value.links, { label: "Nouveau lien", url: "https://" }],
        })),
      removeLink: (index) =>
        withDraft((value) => ({
          ...value,
          links: value.links.filter((_, linkIndex) => linkIndex !== index),
        })),
      startEditing,
      cancelEditing,
      togglePreview: () => {
        if (!editing) return;
        setPreview((current) => !current);
        setHelpSafeStatus(setStatus, preview);
      },
      undo,
      redo,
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
        const base = content;
        savedDraft.current =
          qc.getQueryData<{ content: Data }>([
            ...portfolioKey,
            q.data?.mode ?? "local",
          ])?.content ??
          q.data?.content ??
          DEFAULT;
        const next = mergeContent({ ...base, ...incoming });
        setHistory({
          draft: next,
          past: [base].slice(-MAX_HISTORY),
          future: [],
        });
        setEditing(true);
        setPreview(false);
        setStatus("Contenu importé — vérifiez puis enregistrez.");
      },
    };
  }, [
    content,
    edit,
    editing,
    preview,
    dirty,
    saving,
    status,
    error,
    history.past.length,
    history.future.length,
    q.data,
    qc,
    startEditing,
    cancelEditing,
    undo,
    redo,
    save,
    updateDraft,
  ]);

  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

function setHelpSafeStatus(
  setStatus: (message: string) => void,
  isPreview: boolean,
) {
  setStatus(
    isPreview ? "" : "Aperçu du brouillon — le contenu public n’a pas changé.",
  );
}
