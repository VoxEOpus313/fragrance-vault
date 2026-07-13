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

export interface LayeringAnalysisResult {
  compatibilityScore: number;
  reason: string;
  sharedNotes: string[];
  complementaryNotes: string[];
  conflicts: string[];
  bestSeasons: string[];
  bestOccasions: string[];
  temperatureRange: string;
  longevity: string;
  projection: string;
}

function normalizeNotes(notes: string[]): string[] {
  return notes.map((n) => n.trim().toLowerCase()).filter(Boolean);
}

function sharedNotesBetween(a: Product, b: Product): string[] {
  const notesA = new Set(normalizeNotes(a.notes));
  const notesB = normalizeNotes(b.notes);
  return notesB.filter((n) => notesA.has(n));
}

// Broad scent-note families used to reason about harmony between products,
// independent of exact note-string matches (e.g. "bergamot" and "lemon"
// are both "fresh" even though they're different literal notes).
const NOTE_FAMILIES: Record<string, string[]> = {
  fresh: [
    "bergamot", "lemon", "lime", "citrus", "grapefruit", "mandarin", "orange",
    "aquatic", "marine", "sea salt", "ozonic", "green", "mint", "neroli",
    "petitgrain", "verbena", "pineapple", "cucumber",
  ],
  floral: [
    "rose", "jasmine", "iris", "violet", "lavender", "orange blossom",
    "ylang", "geranium", "peony", "lily", "mimosa", "narcissus", "cyclamen",
  ],
  woody: [
    "cedar", "sandalwood", "vetiver", "oud", "patchouli", "oakmoss",
    "guaiac", "wood", "birch",
  ],
  spicy_oriental: [
    "amber", "tonka", "cinnamon", "saffron", "cardamom", "benzoin",
    "labdanum", "musk", "incense", "pepper", "ginger", "clove", "spice",
    "nutmeg", "coumarin", "leather", "tobacco",
  ],
  gourmand_sweet: [
    "vanilla", "caramel", "sugar", "chocolate", "cocoa", "praline",
    "almond", "honey", "coconut",
  ],
  fruity: [
    "cherry", "pear", "apple", "peach", "plum", "berry", "fig", "tropical",
  ],
};

// Family pairs that are generally considered to layer well together,
// beyond simply sharing literal notes.
const COMPLEMENTARY_FAMILY_PAIRS = new Set([
  "fresh|floral",
  "woody|spicy_oriental",
  "spicy_oriental|gourmand_sweet",
  "fruity|gourmand_sweet",
  "fresh|fruity",
  "woody|gourmand_sweet",
  "floral|spicy_oriental",
]);

function familyKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

function dominantFamilies(notes: string[]): string[] {
  const counts: Record<string, number> = {};
  for (const note of notes) {
    for (const [family, keywords] of Object.entries(NOTE_FAMILIES)) {
      if (keywords.some((kw) => note.includes(kw))) {
        counts[family] = (counts[family] ?? 0) + 1;
      }
    }
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return [];
  const top = entries[0]![1];
  return entries.filter(([, count]) => count === top).map(([family]) => family);
}

const INTENSITY_RANK: Record<string, number> = { light: 1, moderate: 2, strong: 3 };

const FAMILY_LABELS: Record<string, string> = {
  fresh: "fresh",
  floral: "floral",
  woody: "woody",
  spicy_oriental: "spicy/oriental",
  gourmand_sweet: "sweet/gourmand",
  fruity: "fruity",
};

function labelFamilies(families: string[]): string {
  return families.map((f) => FAMILY_LABELS[f] ?? f).join("/");
}

/**
 * Analyzes how well a primary fragrance layers with an optional body spray
 * and an optional beard oil/balm, using only data already present on the
 * products (notes, category, intensity). This is a deterministic, rule-based
 * "AI-style" analysis — no external model calls or extra data are needed.
 */
export function analyzeLayering(
  primary: Product,
  secondary: Product[],
): LayeringAnalysisResult {
  const all = [primary, ...secondary];
  const primaryNotes = normalizeNotes(primary.notes);

  const sharedNotesSet = new Set<string>();
  const complementaryNotesSet = new Set<string>();
  const conflicts: string[] = [];
  const familyPairsSeen = new Set<string>();
  let familyBonus = 0;
  let sharedBonus = 0;

  const primaryFamilies = dominantFamilies(primaryNotes);

  for (const other of secondary) {
    const otherNotes = normalizeNotes(other.notes);
    const shared = sharedNotesBetween(primary, other);
    shared.forEach((n) => sharedNotesSet.add(n));
    otherNotes
      .filter((n) => !shared.includes(n))
      .forEach((n) => complementaryNotesSet.add(n));

    sharedBonus += Math.min(shared.length * 8, 24);

    const otherFamilies = dominantFamilies(otherNotes);
    let pairIsComplementary = shared.length > 0;
    for (const pf of primaryFamilies) {
      for (const of_ of otherFamilies) {
        const key = familyKey(pf, of_);
        if (pf === of_ || COMPLEMENTARY_FAMILY_PAIRS.has(key)) {
          pairIsComplementary = true;
          if (!familyPairsSeen.has(key)) {
            familyPairsSeen.add(key);
            familyBonus += 12;
          }
        }
      }
    }

    if (!pairIsComplementary && shared.length === 0) {
      conflicts.push(
        `${primary.name} and ${other.name} don't share notes or scent families — layering them may read as muddled rather than intentional.`,
      );
    }
  }

  const intensities = all
    .map((p) => (p.intensity ? INTENSITY_RANK[p.intensity] : undefined))
    .filter((v): v is number => v !== undefined);
  const strongCount = all.filter((p) => p.intensity === "strong").length;
  if (strongCount >= 2) {
    conflicts.push(
      "More than one strong-intensity scent is in this stack — they may compete for attention instead of blending.",
    );
  }

  if (conflicts.length === 0) {
    conflicts.push("No significant conflicts detected — this combination should wear cleanly.");
  }

  let score = 50 + sharedBonus + familyBonus;
  if (secondary.length === 0) score -= 5; // single fragrance, nothing to layer against
  score -= (conflicts.length - (conflicts[0]?.startsWith("No significant") ? 1 : 0)) * 12;
  score = Math.max(5, Math.min(100, Math.round(score)));

  const sharedNotes = Array.from(sharedNotesSet).slice(0, 8);
  const complementaryNotes = Array.from(complementaryNotesSet)
    .filter((n) => !sharedNotesSet.has(n))
    .slice(0, 8);

  const avgIntensity = intensities.length
    ? intensities.reduce((a, b) => a + b, 0) / intensities.length
    : 2;

  const allFamilies = new Set(primaryFamilies);
  secondary.forEach((p) => dominantFamilies(normalizeNotes(p.notes)).forEach((f) => allFamilies.add(f)));

  const seasonSet = new Set<string>();
  if (allFamilies.has("fresh") || allFamilies.has("fruity")) {
    seasonSet.add("Spring");
    seasonSet.add("Summer");
  }
  if (allFamilies.has("floral")) seasonSet.add("Spring");
  if (allFamilies.has("woody") || allFamilies.has("spicy_oriental") || allFamilies.has("gourmand_sweet")) {
    seasonSet.add("Fall");
    seasonSet.add("Winter");
  }
  if (seasonSet.size === 0) seasonSet.add("Any season");
  const bestSeasons = Array.from(seasonSet);

  const warmSeason = seasonSet.has("Summer") || seasonSet.has("Spring");
  const coolSeason = seasonSet.has("Fall") || seasonSet.has("Winter");
  let temperatureRange: string;
  if (warmSeason && coolSeason) {
    temperatureRange = "40–85°F (4–29°C)";
  } else if (warmSeason) {
    temperatureRange = "60–90°F (16–32°C)";
  } else if (coolSeason) {
    temperatureRange = "25–60°F (-4–16°C)";
  } else {
    temperatureRange = "50–75°F (10–24°C)";
  }

  const bestOccasions: string[] = [];
  if (avgIntensity <= 1.5) {
    bestOccasions.push("Daily wear", "Office/work");
  } else if (avgIntensity <= 2.3) {
    bestOccasions.push("Casual outings", "Daily wear");
  } else {
    bestOccasions.push("Evening", "Date night");
  }
  if (score >= 75) bestOccasions.push("Special occasions");

  const hasBaseLayer = secondary.some((p) =>
    ["body_wash", "lotion", "cream", "beard_oil", "beard_butter", "beard_balm"].includes(p.category),
  );

  let longevity: string;
  if (avgIntensity >= 2.6) longevity = hasBaseLayer ? "10-14+ hours" : "8-12 hours";
  else if (avgIntensity >= 1.8) longevity = hasBaseLayer ? "7-9 hours" : "6-8 hours";
  else longevity = hasBaseLayer ? "5-7 hours" : "4-6 hours";

  let projection: string;
  if (avgIntensity >= 2.6) projection = "Bold — projects noticeably, especially in the first few hours.";
  else if (avgIntensity >= 1.8) projection = "Moderate — fills personal space without overwhelming a room.";
  else projection = "Close, intimate — noticeable within arm's length.";

  const layerNames = secondary.map((p) => p.name);
  let reason: string;
  if (secondary.length === 0) {
    reason = `${primary.name} stands well on its own${primaryFamilies.length ? ` with its ${labelFamilies(primaryFamilies)} character` : ""}. Add a body spray or beard oil/balm to see how it layers.`;
  } else if (sharedNotes.length > 0) {
    const familyNote = familyBonus > 0 ? " The complementary note families deepen the effect without clashing." : "";
    reason = `${primary.name} layers with ${layerNames.join(" and ")} through shared ${sharedNotes.slice(0, 3).join(", ")} notes, reinforcing the same scent story instead of fighting it.${familyNote} Together they build a fuller, more intentional scent profile than either would alone.`;
  } else if (familyBonus > 0) {
    reason = `${primary.name} and ${layerNames.join(" and ")} don't share exact notes, but their scent families complement each other well, so the combination reads as layered rather than clashing. Expect a rounder, more textured wear than the fragrance alone.`;
  } else {
    reason = `${primary.name} and ${layerNames.join(" and ")} come from different scent families with little overlap, so this pairing is more experimental — it may work in small doses but doesn't reinforce itself the way a closer match would.`;
  }

  return {
    compatibilityScore: score,
    reason,
    sharedNotes,
    complementaryNotes,
    conflicts,
    bestSeasons,
    bestOccasions,
    temperatureRange,
    longevity,
    projection,
  };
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
