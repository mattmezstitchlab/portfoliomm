import { safeFrameUrl } from "@/lib/website-frame";

export type ResolvedProjectVideo = {
  kind: "embed" | "file" | "link";
  url: string;
  provider: "YouTube" | "Vimeo" | "fichier vidéo" | "lien externe";
};

const VIDEO_ID = /^[a-zA-Z0-9_-]{6,20}$/;

/** N’intègre que YouTube/Vimeo et les fichiers vidéo directs autorisés. */
export function resolveProjectVideo(raw: string): ResolvedProjectVideo | null {
  const safeUrl = safeFrameUrl(raw);
  if (!safeUrl) return null;

  const url = new URL(safeUrl);
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();

  if (
    [
      "youtu.be",
      "www.youtube.com",
      "youtube.com",
      "m.youtube.com",
      "www.youtube-nocookie.com",
      "youtube-nocookie.com",
    ].includes(host)
  ) {
    const id =
      host === "youtu.be"
        ? url.pathname.split("/").filter(Boolean)[0]
        : url.pathname.startsWith("/embed/")
          ? url.pathname.split("/")[2]
          : url.pathname.startsWith("/shorts/")
            ? url.pathname.split("/")[2]
            : url.searchParams.get("v");
    if (id && VIDEO_ID.test(id)) {
      return {
        kind: "embed",
        url: `https://www.youtube-nocookie.com/embed/${id}`,
        provider: "YouTube",
      };
    }
  }

  if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
    const segments = url.pathname.split("/").filter(Boolean);
    const id = segments.at(-1);
    if (id && /^\d{6,12}$/.test(id)) {
      return {
        kind: "embed",
        url: `https://player.vimeo.com/video/${id}`,
        provider: "Vimeo",
      };
    }
  }

  if (/\.(mp4|webm|ogv|ogg)$/i.test(url.pathname)) {
    return { kind: "file", url: safeUrl, provider: "fichier vidéo" };
  }

  // Les plateformes inconnues ou interdites en iframe restent accessibles par lien.
  return { kind: "link", url: safeUrl, provider: "lien externe" };
}
