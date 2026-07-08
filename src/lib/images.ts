export function parseImages(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function serializeImages(urls: string[]): string {
  return JSON.stringify(urls.map((u) => u.trim()).filter(Boolean));
}
