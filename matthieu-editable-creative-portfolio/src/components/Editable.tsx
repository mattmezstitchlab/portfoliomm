export function Editable({ value, onChange, edit, className, multiline, placeholder }: { value: string; onChange: (v: string) => void; edit: boolean; className?: string; multiline?: boolean; placeholder?: string }) {
  if (!edit) return <span className={className}>{value}</span>;
  const cls = `${className ?? ""} w-full rounded border border-dashed border-ring bg-transparent px-1 outline-hidden`;
  return multiline ? (
    <textarea value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} rows={4} className={`${cls} resize-y`} />
  ) : (
    <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} />
  );
}
