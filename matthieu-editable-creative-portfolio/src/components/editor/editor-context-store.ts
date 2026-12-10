import { createContext, useContext } from "react";
import type {
  Data,
  LinkItem,
  ProjectVideo,
  StorageMode,
  WebsiteFrame,
  Work,
} from "@/lib/portfolio";

export type EditorContextValue = {
  mode: StorageMode;
  cloudError: string | null;
  content: Data;
  /** True only when draft fields are currently editable, not in preview. */
  edit: boolean;
  /** True while an edit session and draft are kept open, including preview. */
  editing: boolean;
  preview: boolean;
  dirty: boolean;
  saving: boolean;
  status: string;
  error: string;
  canUndo: boolean;
  canRedo: boolean;
  set: <K extends keyof Data>(key: K, value: Data[K]) => void;
  setWork: (index: number, patch: Partial<Work>) => void;
  addFrame: (workIndex: number) => void;
  setFrame: (
    workIndex: number,
    frameIndex: number,
    patch: Partial<WebsiteFrame>,
  ) => void;
  removeFrame: (workIndex: number, frameIndex: number) => void;
  addVideo: (workIndex: number) => void;
  setVideo: (
    workIndex: number,
    videoIndex: number,
    patch: Partial<ProjectVideo>,
  ) => void;
  removeVideo: (workIndex: number, videoIndex: number) => void;
  addWork: () => void;
  removeWork: (index: number) => void;
  moveWork: (index: number, direction: -1 | 1) => void;
  setLink: (index: number, patch: Partial<LinkItem>) => void;
  addLink: () => void;
  removeLink: (index: number) => void;
  startEditing: () => void;
  cancelEditing: () => void;
  togglePreview: () => void;
  undo: () => void;
  redo: () => void;
  save: () => Promise<void>;
  importContent: (raw: unknown) => void;
  reportError: (message: string) => void;
  clearStatus: () => void;
};

export const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor(): EditorContextValue {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error(
      "useEditor doit être utilisé dans <PortfolioEditorProvider>",
    );
  }
  return context;
}
