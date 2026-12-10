import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Texte éditable en place. En lecture, rend un simple <span> (le design ne
 * bouge pas d'un pixel). En édition, rend un champ de la même taille.
 */
export function Editable({
  value,
  onChange,
  edit,
  className,
  multiline,
  placeholder,
  label,
  as = "span",
}: {
  value: string;
  onChange: (v: string) => void;
  edit: boolean;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
  label?: string | undefined;
  as?: "span" | "p" | "div";
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!edit || !multiline || !ref.current) return;
    const el = ref.current;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [edit, multiline, value]);

  if (!edit) {
    const Tag = as;
    return <Tag className={className}>{value}</Tag>;
  }

  const base = cn(
    "w-full rounded-none border-0 border-b border-dashed border-ring/70 bg-transparent p-0 outline-hidden",
    "focus:border-foreground focus:ring-0 transition-colors",
    className,
  );

  if (multiline) {
    return (
      <label className="block w-full">
        {label && (
          <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
            {label}
          </span>
        )}
        <textarea
          ref={ref}
          value={value}
          placeholder={placeholder}
          rows={1}
          onChange={(e) => onChange(e.target.value)}
          className={cn(base, "resize-none overflow-hidden leading-[inherit]")}
          style={{
            font: "inherit",
            color: "inherit",
            letterSpacing: "inherit",
            lineHeight: "inherit",
          }}
        />
      </label>
    );
  }

  return (
    <label className="block w-full">
      {label && (
        <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
          {label}
        </span>
      )}
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={base}
        style={{ font: "inherit", color: "inherit", letterSpacing: "inherit" }}
      />
    </label>
  );
}

export function useToast(message: string) {
  const [visible, setVisible] = useState(Boolean(message));
  useEffect(() => {
    setVisible(Boolean(message));
    if (!message) return;
    const t = setTimeout(() => setVisible(false), 3200);
    return () => clearTimeout(t);
  }, [message]);
  return visible;
}
