import { isVerifiedOwner } from "@/lib/owner";
import { storageMode } from "@/lib/portfolio";
import { supabase } from "@/integrations/supabase/client";

/** Limites adaptées aux images intégrées dans le contenu JSON du portfolio. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
export const MAX_INLINE_IMAGE_BYTES = 1_400_000;
export const MAX_IMAGE_WIDTH = 1600;
export const WEBP_QUALITY = 0.8;

export type ImageUploadResult = {
  value: string;
  originalBytes: number;
  optimizedBytes: number;
  storage: "cloud" | "inline";
  warning?: string;
};

/** Vrai si la valeur est un lien utilisable comme `src` d'image. */
export function isUsableImage(value: string): boolean {
  return /^(https?:\/\/|data:image\/|\/)/.test(value.trim());
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Fichier image illisible"));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("La compression de cette image a échoué"));
          return;
        }
        resolve(blob);
      },
      type,
      quality,
    );
  });
}

/** Redimensionne et encode une image en WebP quand le navigateur le permet. */
export async function optimizeImageFile(file: File): Promise<Blob> {
  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ]);
  if (!allowedTypes.has(file.type)) {
    throw new Error(
      "Formats acceptés : JPEG, PNG, WebP ou AVIF (images fixes).",
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image trop lourde (12 Mo maximum avant optimisation).");
  }

  const img = await loadImage(file);
  const naturalWidth = img.naturalWidth || MAX_IMAGE_WIDTH;
  const ratio = Math.min(1, MAX_IMAGE_WIDTH / naturalWidth);
  const width = Math.max(1, Math.round(naturalWidth * ratio));
  const height = Math.max(
    1,
    Math.round((img.naturalHeight || MAX_IMAGE_WIDTH) * ratio),
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context)
    throw new Error("Ce navigateur ne peut pas traiter les images.");
  context.drawImage(img, 0, 0, width, height);

  const webp = await canvasToBlob(canvas, "image/webp", WEBP_QUALITY);
  if (webp.type === "image/webp") return webp;

  // Fallback pour les navigateurs sans encodeur WebP ; le PNG conserve l'alpha.
  const fallbackType = file.type === "image/png" ? "image/png" : "image/jpeg";
  return canvasToBlob(
    canvas,
    fallbackType,
    fallbackType === "image/jpeg" ? WEBP_QUALITY : undefined,
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(new Error("Impossible de lire l’image compressée."));
    reader.readAsDataURL(blob);
  });
}

function configuredBucket(): string {
  try {
    const env = import.meta.env as Record<string, string | undefined>;
    return (
      env["VITE_SUPABASE_STORAGE_BUCKET"] ||
      (typeof process !== "undefined"
        ? process.env["SUPABASE_STORAGE_BUCKET"]
        : undefined) ||
      "portfolio-media"
    );
  } catch {
    return "portfolio-media";
  }
}

function randomAssetName(): string {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return id;
}

/**
 * Optimise puis téléverse dans Supabase Storage si le bucket partagé existe.
 * Si le bucket est absent ou inaccessible, utilise un data URL compressé et
 * renvoie un avertissement explicite au lieu de perdre le changement.
 */
export async function uploadPortfolioImage(
  file: File,
): Promise<ImageUploadResult> {
  const blob = await optimizeImageFile(file);
  const dataUrl = async () => {
    if (blob.size > MAX_INLINE_IMAGE_BYTES) {
      throw new Error(
        "Image encore trop lourde après optimisation. Configurez le bucket cloud ou réduisez sa taille.",
      );
    }
    return blobToDataUrl(blob);
  };

  if (storageMode() === "cloud") {
    const { data, error } = await supabase.auth.getSession();
    const session = data.session;
    if (error || !session || !isVerifiedOwner(session.user)) {
      throw new Error(
        "Connectez-vous avec le compte propriétaire pour téléverser des médias.",
      );
    }

    const bucket = configuredBucket();
    const extension =
      blob.type === "image/png"
        ? "png"
        : blob.type === "image/jpeg"
          ? "jpg"
          : "webp";
    const path = `${session.user.id}/${randomAssetName()}.${extension}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, blob, {
          cacheControl: "31536000",
          contentType: blob.type,
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(bucket)
        .getPublicUrl(path);
      if (!publicData.publicUrl) throw new Error("URL média absente");
      return {
        value: publicData.publicUrl,
        originalBytes: file.size,
        optimizedBytes: blob.size,
        storage: "cloud",
      };
    } catch {
      return {
        value: await dataUrl(),
        originalBytes: file.size,
        optimizedBytes: blob.size,
        storage: "inline",
        warning: `Le bucket « ${bucket} » n’est pas disponible. Cette image est intégrée au contenu et ne sera partagée qu’après sauvegarde cloud.`,
      };
    }
  }

  return {
    value: await dataUrl(),
    originalBytes: file.size,
    optimizedBytes: blob.size,
    storage: "inline",
  };
}

/**
 * Compatibilité pour les imports existants : fichier optimisé dans le navigateur.
 */
export async function fileToImageDataUrl(file: File): Promise<string> {
  const blob = await optimizeImageFile(file);
  if (blob.size > MAX_INLINE_IMAGE_BYTES) {
    throw new Error(
      "Image encore trop lourde après optimisation (1,4 Mo maximum en stockage local).",
    );
  }
  return blobToDataUrl(blob);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        reject(new Error("Fichier JSON invalide"));
      }
    };
    reader.onerror = () => reject(new Error("Fichier illisible"));
    reader.readAsText(file);
  });
}
