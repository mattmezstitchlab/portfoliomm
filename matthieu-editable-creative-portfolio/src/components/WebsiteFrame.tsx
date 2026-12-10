import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Expand,
  ExternalLink,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import {
  FRAME_VIEWPORTS,
  type FrameDevice,
  type WebsiteFrame as WebsiteFrameData,
} from "@/lib/portfolio";
import { safeFrameUrl } from "@/lib/website-frame";
import { cn } from "@/lib/utils";

const DEVICE_CHOICES: { id: FrameDevice; label: string }[] = [
  { id: "desktop", label: "Ordinateur" },
  { id: "tablet", label: "Tablette" },
  { id: "mobile", label: "Mobile" },
  { id: "custom", label: "Libre" },
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function WebsiteFrame({
  frame,
  edit,
  onChange,
  onRemove,
}: {
  frame: WebsiteFrameData;
  edit: boolean;
  onChange: (patch: Partial<WebsiteFrameData>) => void;
  onRemove?: () => void;
}) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [screenWidth, setScreenWidth] = useState(0);
  const [viewportWidthDraft, setViewportWidthDraft] = useState(
    String(frame.viewportWidth || 1440),
  );
  const [viewportHeightDraft, setViewportHeightDraft] = useState(
    String(frame.viewportHeight || 900),
  );

  const url = safeFrameUrl(frame.url);
  const host = url ? new URL(url).host : "";
  const viewportWidth = clamp(frame.viewportWidth || 1440, 320, 2560);
  const viewportHeight = clamp(frame.viewportHeight || 900, 240, 3000);
  const zoom = clamp(frame.zoom || 1, 0.75, 2.5);
  const maxPan = Math.max(0, (zoom - 1) * 50);
  const panX = clamp(frame.panX || 0, -maxPan, maxPan);
  const panY = clamp(frame.panY || 0, -maxPan, maxPan);
  const scale = screenWidth > 0 ? (screenWidth / viewportWidth) * zoom : zoom;
  const hasBrowserBar = frame.device === "desktop" || frame.device === "custom";

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;

    const measure = () => setScreenWidth(screen.getBoundingClientRect().width);
    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(screen);
    return () => observer.disconnect();
  }, [frame.device, viewportHeight, viewportWidth]);

  useEffect(() => {
    setViewportWidthDraft(String(viewportWidth));
    setViewportHeightDraft(String(viewportHeight));
  }, [viewportHeight, viewportWidth]);

  const updateDevice = (device: FrameDevice) => {
    const viewport = FRAME_VIEWPORTS[device];
    onChange({
      device,
      viewportWidth:
        device === "custom"
          ? frame.device === "custom"
            ? viewportWidth
            : viewport.width
          : viewport.width,
      viewportHeight:
        device === "custom"
          ? frame.device === "custom"
            ? viewportHeight
            : viewport.height
          : viewport.height,
      panX: 0,
      panY: 0,
    });
  };

  const updateZoom = (value: number) => {
    const nextZoom = clamp(value, 0.75, 2.5);
    const nextMaxPan = Math.max(0, (nextZoom - 1) * 50);
    onChange({
      zoom: nextZoom,
      panX: clamp(panX, -nextMaxPan, nextMaxPan),
      panY: clamp(panY, -nextMaxPan, nextMaxPan),
    });
  };

  const commitViewport = (key: "viewportWidth" | "viewportHeight") => {
    const raw =
      key === "viewportWidth" ? viewportWidthDraft : viewportHeightDraft;
    const value = Number(raw);
    if (!raw.trim() || !Number.isFinite(value) || value <= 0) {
      if (key === "viewportWidth") {
        setViewportWidthDraft(String(viewportWidth));
      } else {
        setViewportHeightDraft(String(viewportHeight));
      }
      return;
    }

    const nextValue = clamp(
      Math.round(value),
      key === "viewportWidth" ? 320 : 240,
      key === "viewportWidth" ? 2560 : 3000,
    );
    if (key === "viewportWidth") {
      setViewportWidthDraft(String(nextValue));
    } else {
      setViewportHeightDraft(String(nextValue));
    }
    onChange({ device: "custom", [key]: nextValue });
  };

  const onCropPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!edit || !url || zoom <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX,
      panY,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Certains environnements de prévisualisation ne prennent pas en charge
      // la capture du pointeur ; les curseurs de cadrage restent disponibles.
    }
  };

  const onCropPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    onChange({
      panX: clamp(
        drag.panX + ((event.clientX - drag.startX) / rect.width) * 100,
        -maxPan,
        maxPan,
      ),
      panY: clamp(
        drag.panY + ((event.clientY - drag.startY) / rect.height) * 100,
        -maxPan,
        maxPan,
      ),
    });
  };

  const finishCropDrag = () => {
    dragRef.current = null;
  };

  const frameWidthClass =
    frame.device === "mobile"
      ? "max-w-[330px]"
      : frame.device === "tablet"
        ? "max-w-[620px]"
        : "max-w-[1120px]";

  return (
    <section
      className={cn(
        "space-y-3",
        edit && "rounded-lg border border-dashed border-ring/60 p-3 md:p-4",
      )}
    >
      {edit ? (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Aperçu web</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Intégrez un site dans un cadre et gardez le cadrage choisi.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Ouvrir <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10"
                  aria-label="Supprimer cet aperçu web"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-muted-foreground">
                Titre de la frame
              </span>
              <input
                value={frame.title}
                onChange={(event) => onChange({ title: event.target.value })}
                placeholder="Ex. Site de la marque"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
              />
            </label>
            <label className="block text-xs md:col-span-2">
              <span className="mb-1.5 block font-medium text-muted-foreground">
                URL du site à intégrer
              </span>
              <input
                type="url"
                value={frame.url}
                onChange={(event) => onChange({ url: event.target.value })}
                onBlur={() => {
                  if (url && url !== frame.url) onChange({ url });
                }}
                placeholder="https://exemple.com"
                aria-label="URL du site"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
              />
              {frame.url.trim() && !url && (
                <span className="mt-1.5 block text-[11px] text-destructive">
                  Saisissez une adresse http:// ou https:// valide.
                </span>
              )}
            </label>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Format du cadre
            </p>
            <div className="flex flex-wrap gap-2">
              {DEVICE_CHOICES.map((choice) => {
                const selected = frame.device === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => updateDevice(choice.id)}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                      selected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {choice.id === "desktop" ? (
                      <Monitor className="h-3.5 w-3.5" />
                    ) : choice.id === "tablet" ? (
                      <Tablet className="h-3.5 w-3.5" />
                    ) : choice.id === "mobile" ? (
                      <Smartphone className="h-3.5 w-3.5" />
                    ) : (
                      <Expand className="h-3.5 w-3.5" />
                    )}
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>

          {frame.device === "custom" && (
            <div className="grid max-w-sm grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="mb-1.5 block text-muted-foreground">
                  Largeur du site (px)
                </span>
                <input
                  type="number"
                  min={320}
                  max={2560}
                  value={viewportWidthDraft}
                  onChange={(event) =>
                    setViewportWidthDraft(event.target.value)
                  }
                  onBlur={() => commitViewport("viewportWidth")}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1.5 block text-muted-foreground">
                  Hauteur visible (px)
                </span>
                <input
                  type="number"
                  min={240}
                  max={3000}
                  value={viewportHeightDraft}
                  onChange={(event) =>
                    setViewportHeightDraft(event.target.value)
                  }
                  onBlur={() => commitViewport("viewportHeight")}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-hidden focus:border-foreground"
                />
              </label>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-3">
            <label className="block text-xs md:col-span-1">
              <span className="mb-1.5 flex justify-between text-muted-foreground">
                <span>Zoom</span>
                <span className="font-medium text-foreground">
                  {Math.round(zoom * 100)}%
                </span>
              </span>
              <input
                type="range"
                min={0.75}
                max={2.5}
                step={0.05}
                value={zoom}
                onChange={(event) => updateZoom(Number(event.target.value))}
                aria-label="Zoom du cadrage"
                className="w-full accent-foreground"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1.5 flex justify-between text-muted-foreground">
                <span>Cadrage horizontal</span>
                <span>{Math.round(panX)}%</span>
              </span>
              <input
                type="range"
                min={-maxPan}
                max={maxPan}
                step={0.5}
                value={panX}
                disabled={maxPan === 0}
                onChange={(event) =>
                  onChange({ panX: Number(event.target.value) })
                }
                aria-label="Cadrage horizontal"
                className="w-full accent-foreground disabled:opacity-40"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1.5 flex justify-between text-muted-foreground">
                <span>Cadrage vertical</span>
                <span>{Math.round(panY)}%</span>
              </span>
              <input
                type="range"
                min={-maxPan}
                max={maxPan}
                step={0.5}
                value={panY}
                disabled={maxPan === 0}
                onChange={(event) =>
                  onChange({ panY: Number(event.target.value) })
                }
                aria-label="Cadrage vertical"
                className="w-full accent-foreground disabled:opacity-40"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 text-sm">
          <h3 className="min-w-0 truncate font-medium">
            {frame.title.trim() || host || "Aperçu web"}
          </h3>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Ouvrir le site <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      <div className="rounded-xl bg-muted/50 p-3 md:p-5">
        <div className={cn("mx-auto w-full", frameWidthClass)}>
          <div
            className={cn(
              "overflow-hidden shadow-sm",
              frame.device === "mobile"
                ? "rounded-[2.25rem] border-[7px] border-neutral-900 bg-neutral-900 p-1.5"
                : frame.device === "tablet"
                  ? "rounded-[1.75rem] border-[8px] border-neutral-900 bg-neutral-900 p-1.5"
                  : "rounded-lg border border-foreground/10 bg-background",
            )}
          >
            {hasBrowserBar && (
              <div className="flex h-8 items-center gap-1.5 border-b bg-background px-3 text-[10px] text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                <span className="ml-2 min-w-0 flex-1 truncate rounded bg-muted px-3 py-1 text-center">
                  {host || "Aperçu du site"}
                </span>
              </div>
            )}
            <div
              ref={screenRef}
              className="relative w-full overflow-hidden bg-white"
              style={{ aspectRatio: `${viewportWidth} / ${viewportHeight}` }}
            >
              {url ? (
                <iframe
                  src={url}
                  title={frame.title.trim() || `Aperçu de ${host}`}
                  loading="lazy"
                  sandbox="allow-scripts allow-forms allow-popups"
                  referrerPolicy="no-referrer"
                  tabIndex={-1}
                  className="absolute border-0"
                  style={{
                    width: `${viewportWidth}px`,
                    height: `${viewportHeight}px`,
                    left: `${50 + panX}%`,
                    top: `${50 + panY}%`,
                    transform: `translate(-50%, -50%) scale(${scale})`,
                    transformOrigin: "center center",
                    maxWidth: "none",
                    pointerEvents: "none",
                  }}
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center px-6 text-center text-xs text-muted-foreground">
                  {edit
                    ? "Collez l’URL d’un site pour afficher son aperçu ici."
                    : "Aucun aperçu disponible."}
                </div>
              )}

              {edit && url && (
                <div
                  role="presentation"
                  aria-label="Déplacer le cadrage de l’aperçu"
                  title={
                    zoom > 1
                      ? "Glissez pour déplacer le cadrage"
                      : "Augmentez le zoom pour recadrer"
                  }
                  className={cn(
                    "absolute inset-0 z-10 touch-none",
                    zoom > 1
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-default",
                  )}
                  onPointerDown={onCropPointerDown}
                  onPointerMove={onCropPointerMove}
                  onPointerUp={finishCropDrag}
                  onPointerCancel={finishCropDrag}
                  onLostPointerCapture={finishCropDrag}
                >
                  <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-background/90 px-3 py-1.5 text-[10px] text-foreground shadow-sm">
                    {zoom > 1
                      ? "Glissez pour déplacer le cadrage"
                      : "Augmentez le zoom pour recadrer"}
                  </span>
                </div>
              )}

              {frame.device === "mobile" && (
                <span className="pointer-events-none absolute left-1/2 top-1.5 z-20 h-3 w-16 -translate-x-1/2 rounded-full bg-neutral-900" />
              )}
            </div>
          </div>
        </div>
      </div>

      {edit && (
        <div className="flex items-start justify-between gap-3 text-[11px] text-muted-foreground">
          <p className="max-w-2xl">
            Le cadre garde ce recadrage en lecture seule. Certains sites
            interdisent l’intégration en iframe ; dans ce cas, le lien « Ouvrir
            le site » reste disponible.
          </p>
          <button
            type="button"
            onClick={() => onChange({ zoom: 1, panX: 0, panY: 0 })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 hover:bg-muted hover:text-foreground"
            title="Réinitialiser le zoom et le recadrage"
          >
            <RotateCcw className="h-3 w-3" /> Réinitialiser
          </button>
        </div>
      )}
    </section>
  );
}
