import type { Product } from "@workspace/db";

const CATEGORY_LAYER_ORDER: Record<string, number> = {
  body_wash: 0,
  beard_oil: 1,
  beard_butter: 1,
  beard_balm: 1,
  lotion: 2,
  cream: 2,
  perfume: 3,
  cologne: 3,
};

const SCENTED_CATEGORIES = new Set([
  "perfume",
  "cologne",
  "body_wash",
  "lotion",
  "cream",
  "beard_oil",
  "beard_butter",
  "beard_balm",
]);

export interface ComboSuggestionResult {
  products: Product[];
  sharedNotes: string[];
  reason: string;
}

function normalizeNotes(notes: string[]): string[] {
  return notes.map((n) => n.trim().toLowerCase()).filter(Boolean);
}

function sharedNotesBetween(a: Product, b: Product): string[] {
  const notesA = new Set(normalizeNotes(a.notes));
  const notesB = normalizeNotes(b.notes);
  return notesB.filter((n) => notesA.has(n));
}

/**
 * Generates layering suggestions by pairing complementary product
 * categories (e.g. a fragrance with a base layer like body wash or lotion)
 * that share overlapping scent notes, favoring pairs from different
 * "layers" of a routine so the suggestion reads like a real routine
 * rather than two competing perfumes.
 */
export function generateComboSuggestions(
  products: Product[],
): ComboSuggestionResult[] {
  const scented = products.filter((p) => SCENTED_CATEGORIES.has(p.category));
  const suggestions: ComboSuggestionResult[] = [];

  for (let i = 0; i < scented.length; i++) {
    for (let j = i + 1; j < scented.length; j++) {
      const a = scented[i];
      const b = scented[j];
      if (!a || !b) continue;
      if (a.category === b.category) continue;

      const shared = sharedNotesBetween(a, b);
      const layerA = CATEGORY_LAYER_ORDER[a.category] ?? 3;
      const layerB = CATEGORY_LAYER_ORDER[b.category] ?? 3;
      const isDifferentLayer = layerA !== layerB;

      if (shared.length === 0 && !isDifferentLayer) continue;

      let reason: string;
      if (shared.length > 0 && isDifferentLayer) {
        reason = `${a.name} and ${b.name} share ${shared.join(", ")} notes and sit at different layers of a routine, making them layer seamlessly.`;
      } else if (shared.length > 0) {
        reason = `${a.name} and ${b.name} both carry ${shared.join(", ")} notes, so they reinforce each other without clashing.`;
      } else {
        reason = `${a.name} works as a base layer under ${b.name}, letting the fragrance build on a clean, complementary foundation.`;
      }

      suggestions.push({
        products: [a, b],
        sharedNotes: shared,
        reason,
      });
    }
  }

  suggestions.sort((x, y) => y.sharedNotes.length - x.sharedNotes.length);

  return suggestions.slice(0, 12);
}
