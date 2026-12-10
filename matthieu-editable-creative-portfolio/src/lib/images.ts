/** Limite volontairement basse : les images sont stockées dans le contenu du
 *  portfolio (jsonb / navigateur), pas dans un bucket. On redimensionne pour
 *  garder un site rapide. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 1600;
export const JPEG_QUALITY = 0.82;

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

/**
 * Convertit un fichier choisi par l'utilisateur en image compressée (data URL),
 * afin que le portfolio reste autonome sans configuration de stockage.
 */
export async function fileToImageDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/"))
    throw new Error("Ce fichier n'est pas une image");
  if (file.size > MAX_UPLOAD_BYTES)
    throw new Error("Image trop lourde (12 Mo maximum)");

  const img = await loadImage(file);
  const ratio = Math.min(
    1,
    MAX_IMAGE_WIDTH / (img.naturalWidth || MAX_IMAGE_WIDTH),
  );
  const width = Math.max(
    1,
    Math.round((img.naturalWidth || MAX_IMAGE_WIDTH) * ratio),
  );
  const height = Math.max(
    1,
    Math.round((img.naturalHeight || MAX_IMAGE_WIDTH) * ratio),
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Ce navigateur ne peut pas traiter les images");
  ctx.drawImage(img, 0, 0, width, height);

  // PNG conservé si le fichier d'origine était un PNG (transparence), sinon JPEG.
  if (file.type === "image/png" && width * height < 1_500_000) {
    return canvas.toDataURL("image/png");
  }
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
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
