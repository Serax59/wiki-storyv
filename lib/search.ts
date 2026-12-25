export type SearchEntry = {
  href: string;
  title: string;
  category: string;
  description: string;
  sections: number;
  readMinutes: number;
  text: string;
};

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Classe les pages selon les mots cherchés : titre > description > texte. */
export const searchEntries = (entries: SearchEntry[], query: string) => {
  const terms = norm(query).split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  return entries
    .map((entry) => {
      const title = norm(entry.title);
      const desc = norm(entry.description);
      const text = norm(entry.text);
      let score = 0;
      for (const term of terms) {
        const inTitle = title.includes(term);
        const inDesc = desc.includes(term);
        const inText = text.includes(term);
        if (!inTitle && !inDesc && !inText) return { entry, score: 0 };
        score += (inTitle ? 6 : 0) + (inDesc ? 3 : 0) + (inText ? 1 : 0);
      }
      return { entry, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.entry);
};

/** Extrait du texte autour du premier mot trouvé. */
export const snippet = (text: string, query: string, size = 140) => {
  const term = norm(query).split(/\s+/).find((t) => t.length > 1);
  if (!term) return text.slice(0, size);
  const at = norm(text).indexOf(term);
  if (at < 0) return text.slice(0, size) + (text.length > size ? '…' : '');
  const start = Math.max(0, at - 50);
  return (start > 0 ? '…' : '') + text.slice(start, start + size) + (start + size < text.length ? '…' : '');
};
