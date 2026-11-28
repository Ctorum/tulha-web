import { CATALOG, SECTION_SLUG } from "./catalog.ts";
import type { Section } from "./pantry";

export const norm = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

const KEYS = CATALOG.flatMap((c) => [c.name, ...c.aliases].map((n) => ({ key: norm(n), c })))
  .filter((k) => k.key)
  .sort((a, b) => b.key.length - a.key.length);
const EXACT = new Map<string, (typeof CATALOG)[number]>();
for (const k of KEYS) if (!EXACT.has(k.key)) EXACT.set(k.key, k.c);

export function catalogMatch(name: string) {
  const n = norm(name);
  if (!n) return undefined;
  const hit = EXACT.get(n);
  if (hit) return hit;
  const padded = ` ${n} `;
  return KEYS.find((k) => padded.includes(` ${k.key} `))?.c;
}

export const sectionIcon = (section: Section | string) =>
  `/icons/sections/${SECTION_SLUG[section as Section] ?? SECTION_SLUG.Mercearia}.png`;

export function iconFor(name: string, section: Section | string) {
  const c = catalogMatch(name);
  return c ? `/icons/items/${c.slug}.png` : sectionIcon(section);
}
