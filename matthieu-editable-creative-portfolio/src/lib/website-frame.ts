/** Accepte une URL web uniquement : les protocoles javascript: et data: sont refusés. */
export function safeFrameUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const candidate = value.startsWith("//")
    ? `https:${value}`
    : /^[a-z][a-z\d+.-]*:/i.test(value)
      ? value
      : `https://${value}`;

  try {
    const url = new URL(candidate);
    if (
      !url.hostname ||
      url.hostname.includes("%") ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
