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

const FRAGRANCE_CATEGORIES = new Set(["perfume", "cologne"]);
const SECONDARY_CATEGORIES = new Set([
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

export type MatchCategory =
  | "Excellent Match"
  | "Very Good"
  | "Good"
  | "Experimental"
  | "Avoid";

export interface LayeringAnalysisResult {
  compatibilityScore: number;
  /** Unclamped internal score used to break ties among 100-capped results when ranking. Not part of the public API shape (stripped by response validation). */
  rawScore: number;
  matchCategory: MatchCategory;
  reason: string;
  reasons: string[];
  sharedNotes: string[];
  complementaryNotes: string[];
  conflicts: string[];
  bestSeasons: string[];
  bestOccasions: string[];
  temperatureRange: string;
  longevity: string;
  projection: string;
}

export interface RankedRecommendation extends LayeringAnalysisResult {
  productIds: number[];
}

export type RecommendationType =
  | "office"
  | "casual"
  | "date_night"
  | "formal"
  | "summer"
  | "winter"
  | "spring"
  | "fall"
  | "high_compliment"
  | "signature_scent";

function normalizeNotes(notes: string[]): string[] {
  return notes.map((n) => n.trim().toLowerCase()).filter(Boolean);
}

function sharedNotesBetween(a: Product, b: Product): string[] {
  const notesA = new Set(normalizeNotes(a.notes));
  const notesB = normalizeNotes(b.notes);
  return notesB.filter((n) => notesA.has(n));
}

// ---------------------------------------------------------------------------
// Fragrance family taxonomy
// ---------------------------------------------------------------------------
// Every family carries: the keywords used to detect it from free-text notes,
// its typical note "tier" (top/heart/base, i.e. how quickly it evaporates),
// which seasons it tends to suit, and how well it fits common occasions.
// This is the backbone of the whole rule-based scoring engine below.

export type Family =
  | "citrus"
  | "fresh"
  | "aquatic"
  | "aromatic"
  | "green"
  | "floral"
  | "fruity"
  | "gourmand"
  | "woody"
  | "amber"
  | "leather"
  | "tobacco"
  | "vanilla"
  | "musk"
  | "oud"
  | "spicy"
  | "resinous";

export type Tier = "top" | "heart" | "base";

interface OccasionAffinity {
  office: number;
  casual: number;
  date_night: number;
  formal: number;
}

interface FamilyDef {
  label: string;
  keywords: string[];
  tier: Tier;
  seasons: Array<"spring" | "summer" | "fall" | "winter">;
  occasions: OccasionAffinity;
}

export const FAMILY_DEFS: Record<Family, FamilyDef> = {
  citrus: {
    label: "citrus",
    keywords: ["bergamot", "lemon", "lime", "orange", "grapefruit", "mandarin", "citrus", "yuzu", "citron"],
    tier: "top",
    seasons: ["spring", "summer"],
    occasions: { office: 3, casual: 3, date_night: 1, formal: 1 },
  },
  fresh: {
    label: "fresh",
    keywords: ["fresh", "crisp", "clean", "linen", "cotton", "ozonic"],
    tier: "top",
    seasons: ["spring", "summer"],
    occasions: { office: 3, casual: 3, date_night: 1, formal: 1 },
  },
  aquatic: {
    label: "aquatic",
    keywords: ["aquatic", "marine", "sea salt", "ocean", "water", "seaweed", "rain"],
    tier: "top",
    seasons: ["summer"],
    occasions: { office: 2, casual: 3, date_night: 1, formal: 0 },
  },
  aromatic: {
    label: "aromatic",
    keywords: ["lavender", "rosemary", "sage", "basil", "thyme", "mint", "peppermint", "fougere", "herbal", "geranium"],
    tier: "heart",
    seasons: ["spring", "fall"],
    occasions: { office: 2, casual: 2, date_night: 1, formal: 2 },
  },
  green: {
    label: "green",
    keywords: ["green", "grass", "galbanum", "fig leaf", "violet leaf", "tomato leaf", "tea"],
    tier: "top",
    seasons: ["spring"],
    occasions: { office: 2, casual: 3, date_night: 0, formal: 1 },
  },
  floral: {
    label: "floral",
    keywords: ["rose", "jasmine", "iris", "violet", "ylang", "peony", "lily", "mimosa", "narcissus", "orange blossom", "neroli", "magnolia", "tuberose", "dahlia", "petitgrain"],
    tier: "heart",
    seasons: ["spring", "summer"],
    occasions: { office: 1, casual: 2, date_night: 2, formal: 2 },
  },
  fruity: {
    label: "fruity",
    keywords: ["cherry", "pear", "apple", "peach", "plum", "berry", "fig", "apricot", "mango", "pineapple", "tropical", "melon"],
    tier: "top",
    seasons: ["spring", "summer"],
    occasions: { office: 1, casual: 3, date_night: 1, formal: 0 },
  },
  gourmand: {
    label: "gourmand",
    keywords: ["caramel", "sugar", "chocolate", "cocoa", "praline", "almond", "honey", "coconut", "marshmallow", "gourmand"],
    tier: "heart",
    seasons: ["fall", "winter"],
    occasions: { office: 0, casual: 2, date_night: 3, formal: 1 },
  },
  woody: {
    label: "woody",
    keywords: ["cedar", "sandalwood", "vetiver", "oakmoss", "guaiac", "birch", "wood", "cypress", "patchouli"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 2, casual: 2, date_night: 2, formal: 3 },
  },
  amber: {
    label: "amber",
    keywords: ["amber", "labdanum", "ambergris", "ambroxan"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 1, casual: 1, date_night: 3, formal: 3 },
  },
  leather: {
    label: "leather",
    keywords: ["leather", "suede"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 1, casual: 1, date_night: 2, formal: 3 },
  },
  tobacco: {
    label: "tobacco",
    keywords: ["tobacco", "pipe tobacco"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 0, casual: 1, date_night: 3, formal: 3 },
  },
  vanilla: {
    label: "vanilla",
    keywords: ["vanilla", "tonka", "benzoin", "coumarin"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 0, casual: 2, date_night: 3, formal: 1 },
  },
  musk: {
    label: "musk",
    keywords: ["musk", "white musk"],
    tier: "base",
    seasons: ["spring", "summer", "fall", "winter"],
    occasions: { office: 2, casual: 2, date_night: 2, formal: 2 },
  },
  oud: {
    label: "oud",
    keywords: ["oud", "agarwood", "aoud"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 0, casual: 1, date_night: 2, formal: 3 },
  },
  spicy: {
    label: "spicy",
    keywords: ["pepper", "cinnamon", "cardamom", "clove", "saffron", "ginger", "nutmeg", "spice", "pink pepper", "chili"],
    tier: "heart",
    seasons: ["fall", "winter"],
    occasions: { office: 1, casual: 2, date_night: 3, formal: 2 },
  },
  resinous: {
    label: "resinous/incense",
    keywords: ["incense", "frankincense", "myrrh", "resin", "elemi", "olibanum", "styrax"],
    tier: "base",
    seasons: ["fall", "winter"],
    occasions: { office: 0, casual: 1, date_night: 2, formal: 3 },
  },
};

const ALL_FAMILIES = Object.keys(FAMILY_DEFS) as Family[];

// Family pairs that are generally considered to layer/compose well together,
// beyond simply sharing literal notes (classic perfumery accords).
const COMPLEMENTARY_FAMILY_PAIRS = new Set<string>(
  [
    ["citrus", "aquatic"],
    ["citrus", "green"],
    ["citrus", "floral"],
    ["citrus", "woody"],
    ["fresh", "aquatic"],
    ["fresh", "citrus"],
    ["aromatic", "woody"],
    ["aromatic", "citrus"],
    ["green", "floral"],
    ["green", "aromatic"],
    ["floral", "musk"],
    ["floral", "woody"],
    ["floral", "fruity"],
    ["fruity", "gourmand"],
    ["gourmand", "vanilla"],
    ["gourmand", "spicy"],
    ["woody", "amber"],
    ["woody", "leather"],
    ["woody", "tobacco"],
    ["woody", "oud"],
    ["woody", "musk"],
    ["amber", "spicy"],
    ["amber", "resinous"],
    ["amber", "vanilla"],
    ["amber", "oud"],
    ["leather", "tobacco"],
    ["leather", "spicy"],
    ["tobacco", "vanilla"],
    ["tobacco", "resinous"],
    ["vanilla", "spicy"],
    ["musk", "amber"],
    ["oud", "floral"],
    ["oud", "amber"],
    ["oud", "spicy"],
    ["resinous", "spicy"],
    ["resinous", "oud"],
  ].map(([a, b]) => familyKey(a!, b!)),
);

const HEAVY_FAMILIES = new Set<Family>(["gourmand", "vanilla", "amber", "oud", "musk", "resinous"]);

function familyKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

/** Weighted count of how strongly each family is represented in a note list. */
function familyWeights(notes: string[]): Partial<Record<Family, number>> {
  const weights: Partial<Record<Family, number>> = {};
  for (const note of notes) {
    for (const family of ALL_FAMILIES) {
      if (FAMILY_DEFS[family].keywords.some((kw) => note.includes(kw))) {
        weights[family] = (weights[family] ?? 0) + 1;
      }
    }
  }
  return weights;
}

/** The family (or families, if tied) with the strongest signal. */
function dominantFamilies(weights: Partial<Record<Family, number>>): Family[] {
  const entries = Object.entries(weights) as [Family, number][];
  if (entries.length === 0) return [];
  const top = Math.max(...entries.map(([, count]) => count));
  return entries.filter(([, count]) => count === top).map(([family]) => family);
}

function tiersPresent(weights: Partial<Record<Family, number>>): Set<Tier> {
  const tiers = new Set<Tier>();
  for (const family of Object.keys(weights) as Family[]) {
    tiers.add(FAMILY_DEFS[family].tier);
  }
  return tiers;
}

const INTENSITY_RANK: Record<string, number> = { light: 1, moderate: 2, strong: 3 };

function labelFamilies(families: Family[]): string {
  return families.map((f) => FAMILY_DEFS[f].label).join("/");
}

/** Seasons a single product suits, derived from its family composition. */
function productSeasons(weights: Partial<Record<Family, number>>): string[] {
  const scores: Record<string, number> = { spring: 0, summer: 0, fall: 0, winter: 0 };
  for (const [family, weight] of Object.entries(weights) as [Family, number][]) {
    for (const season of FAMILY_DEFS[family].seasons) {
      scores[season] = (scores[season] ?? 0) + weight;
    }
  }
  const max = Math.max(...Object.values(scores));
  if (max === 0) return ["Year-round"];
  const threshold = max * 0.6;
  const labels: Record<string, string> = { spring: "Spring", summer: "Summer", fall: "Fall", winter: "Winter" };
  return Object.entries(scores)
    .filter(([, score]) => score >= threshold && score > 0)
    .map(([season]) => labels[season]!);
}

/** Occasions a single product suits, derived from family composition + intensity. */
function productOccasions(weights: Partial<Record<Family, number>>, intensity: string | null): string[] {
  const scores: OccasionAffinity = { office: 0, casual: 0, date_night: 0, formal: 0 };
  for (const [family, weight] of Object.entries(weights) as [Family, number][]) {
    const affinity = FAMILY_DEFS[family].occasions;
    scores.office += affinity.office * weight;
    scores.casual += affinity.casual * weight;
    scores.date_night += affinity.date_night * weight;
    scores.formal += affinity.formal * weight;
  }
  if (intensity === "light") {
    scores.office *= 1.3;
    scores.casual *= 1.15;
  } else if (intensity === "strong") {
    scores.date_night *= 1.3;
    scores.formal *= 1.2;
    scores.office *= 0.8;
  }
  const max = Math.max(...Object.values(scores));
  if (max === 0) return ["Casual"];
  const threshold = max * 0.65;
  const labels: Record<keyof OccasionAffinity, string> = {
    office: "Office",
    casual: "Casual",
    date_night: "Date Night",
    formal: "Formal",
  };
  return (Object.entries(scores) as [keyof OccasionAffinity, number][])
    .filter(([, score]) => score >= threshold && score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([occasion]) => labels[occasion]);
}

function matchCategoryFor(score: number): MatchCategory {
  if (score >= 90) return "Excellent Match";
  if (score >= 80) return "Very Good";
  if (score >= 70) return "Good";
  if (score >= 60) return "Experimental";
  return "Avoid";
}

interface ProductProfile {
  product: Product;
  notes: string[];
  weights: Partial<Record<Family, number>>;
  dominant: Family[];
  tiers: Set<Tier>;
  seasons: string[];
  occasions: string[];
}

function profileProduct(product: Product): ProductProfile {
  const notes = normalizeNotes(product.notes);
  const weights = familyWeights(notes);
  return {
    product,
    notes,
    weights,
    dominant: dominantFamilies(weights),
    tiers: tiersPresent(weights),
    seasons: productSeasons(weights),
    occasions: productOccasions(weights, product.intensity),
  };
}

function intersectOrUnion(lists: string[][]): string[] {
  if (lists.length === 0) return [];
  if (lists.length === 1) return lists[0]!;
  const intersection = lists.reduce((acc, list) => acc.filter((x) => list.includes(x)));
  if (intersection.length > 0) return intersection;
  return Array.from(new Set(lists.flat()));
}

/**
 * Core rule-based scoring engine shared by the single-combo analyzer and the
 * bulk recommendation ranker. Scores a primary fragrance plus 0-2 secondary
 * layers (body spray/wash, beard oil/balm) on a 0-100 scale using: shared
 * literal notes, complementary fragrance families (17-family taxonomy),
 * seasonal compatibility, occasion compatibility, a penalty for redundant
 * "heavy" dominant notes, and a bonus for a balanced top/heart/base
 * structure. Every score comes with an explainable list of reasons.
 */
export function computeLayeringScore(products: Product[]): LayeringAnalysisResult {
  if (products.length === 0) {
    throw new Error("computeLayeringScore requires at least one product");
  }

  const profiles = products.map(profileProduct);
  const primary = profiles[0]!;
  const secondaries = profiles.slice(1);

  const reasons: string[] = [];
  const conflicts: string[] = [];
  let score = 50;

  const sharedNotesSet = new Set<string>();
  const complementaryNotesSet = new Set<string>();

  if (secondaries.length === 0) {
    // Solo scoring: reward versatility and internal structure rather than
    // pairwise interaction, since there's nothing to layer against yet.
    if (primary.tiers.size >= 3) {
      score += 15;
      reasons.push("Balanced top, heart, and base notes give this fragrance a complete, long-lasting structure on its own.");
    } else if (primary.tiers.size === 2) {
      score += 8;
      reasons.push("Spans multiple note tiers, giving it some development over time.");
    }
    const familyCount = Object.keys(primary.weights).length;
    if (familyCount >= 3) {
      score += 8;
      reasons.push(`A complex, multi-faceted composition spanning ${labelFamilies(primary.dominant)} and more.`);
    }
    if (!primary.seasons.includes("Year-round") && primary.seasons.length >= 3) {
      score += 8;
      reasons.push("Versatile enough to wear across most of the year.");
    } else if (primary.seasons.includes("Year-round")) {
      score += 4;
      reasons.push("A neutral profile that doesn't lock it into one season.");
    }
    if (primary.occasions.length >= 2) {
      score += 6;
      reasons.push(`Fits a range of occasions, including ${primary.occasions.join(" and ").toLowerCase()}.`);
    }
    if (primary.product.intensity === "moderate") {
      score += 8;
      reasons.push("Moderate projection makes it easy to wear daily without overwhelming a room.");
    } else if (primary.product.intensity === "strong") {
      score += 4;
      reasons.push("Bold projection makes a memorable statement.");
    } else if (primary.product.intensity === "light") {
      score += 2;
    }
  } else {
    for (const secondary of secondaries) {
      const shared = sharedNotesBetween(primary.product, secondary.product);
      shared.forEach((n) => sharedNotesSet.add(n));
      secondary.notes.filter((n) => !shared.includes(n)).forEach((n) => complementaryNotesSet.add(n));

      if (shared.length > 0) {
        score += Math.min(shared.length * 7, 21);
        reasons.push(
          `Both fragrances share ${shared.slice(0, 3).join(", ")} note${shared.length > 1 ? "s" : ""}.`,
        );
      }

      // Family complementarity, weighted by how strongly each family shows up.
      let pairFamilyBonus = 0;
      const seenPairs = new Set<string>();
      for (const [pf, pw] of Object.entries(primary.weights) as [Family, number][]) {
        for (const [sf, sw] of Object.entries(secondary.weights) as [Family, number][]) {
          const key = familyKey(pf, sf);
          if (seenPairs.has(key)) continue;
          if (pf === sf) {
            seenPairs.add(key);
            pairFamilyBonus += Math.min(pw + sw, 4);
          } else if (COMPLEMENTARY_FAMILY_PAIRS.has(key)) {
            seenPairs.add(key);
            pairFamilyBonus += Math.min(pw + sw, 6);
            reasons.push(
              `The ${FAMILY_DEFS[pf].label} character complements the ${FAMILY_DEFS[sf].label} accord.`,
            );
          }
        }
      }
      pairFamilyBonus = Math.min(pairFamilyBonus, 24);
      score += pairFamilyBonus;

      if (shared.length === 0 && pairFamilyBonus === 0) {
        const msg = `${primary.product.name} and ${secondary.product.name} don't share notes or complementary families — this pairing may read as muddled rather than intentional.`;
        conflicts.push(msg);
        reasons.push(msg);
        score -= 12;
      }

      // Redundant "heavy" dominant notes: two strong, sweet/heavy scents can
      // compete instead of blending.
      const heavyOverlap = primary.dominant.filter((f) => secondary.dominant.includes(f) && HEAVY_FAMILIES.has(f));
      const avgIntensity =
        ((INTENSITY_RANK[primary.product.intensity ?? ""] ?? 2) +
          (INTENSITY_RANK[secondary.product.intensity ?? ""] ?? 2)) /
        2;
      if (heavyOverlap.length > 0 && (avgIntensity >= 2.3 || shared.length >= 3)) {
        score -= 10;
        const msg = "Too many competing sweet/heavy notes could overwhelm rather than blend.";
        conflicts.push(msg);
        reasons.push(msg);
      }

      if (primary.product.intensity === "strong" && secondary.product.intensity === "strong") {
        score -= 8;
        const msg = "Projection may become overwhelming with two strong-intensity products layered together.";
        conflicts.push(msg);
        reasons.push(msg);
      }

      // Seasonal compatibility between this pair.
      const seasonOverlap = primary.seasons.filter(
        (s) => s !== "Year-round" && secondary.seasons.includes(s),
      );
      if (seasonOverlap.length > 0) {
        score += 8;
        reasons.push(`Both perform well in ${seasonOverlap.join("/").toLowerCase()} weather.`);
      } else if (!primary.seasons.includes("Year-round") && !secondary.seasons.includes("Year-round")) {
        score -= 6;
        const msg = "Seasonal mismatch — one leans toward warm weather, the other toward cold.";
        conflicts.push(msg);
        reasons.push(msg);
      }

      // Occasion compatibility between this pair.
      const occasionOverlap = primary.occasions.filter((o) => secondary.occasions.includes(o));
      if (occasionOverlap.length > 0) {
        score += 6;
        reasons.push(`Both suit ${occasionOverlap.join(" and ").toLowerCase()} settings.`);
      }
    }

    // Balanced top/heart/base structure across the whole stack.
    const combinedTiers = new Set<Tier>();
    profiles.forEach((p) => p.tiers.forEach((t) => combinedTiers.add(t)));
    if (combinedTiers.size === 3) {
      score += 10;
      reasons.push("Together they balance top, heart, and base notes for a fuller, longer-lasting structure.");
    } else if (combinedTiers.size === 1) {
      score -= 6;
      reasons.push("This combination leans on a single note tier and may feel one-dimensional or fade quickly.");
    }
  }

  const rawScore = score;
  score = Math.max(5, Math.min(100, Math.round(score)));
  const matchCategory = matchCategoryFor(score);

  if (conflicts.length === 0) {
    conflicts.push("No significant conflicts detected — this combination should wear cleanly.");
  }
  if (reasons.length === 0) {
    reasons.push("A neutral pairing with no strong reinforcing or conflicting signals.");
  }

  const sharedNotes = Array.from(sharedNotesSet).slice(0, 8);
  const complementaryNotes = Array.from(complementaryNotesSet)
    .filter((n) => !sharedNotesSet.has(n))
    .slice(0, 8);

  const bestSeasons = intersectOrUnion(profiles.map((p) => p.seasons));
  const bestOccasions = intersectOrUnion(profiles.map((p) => p.occasions));

  const warmSeason = bestSeasons.includes("Summer") || bestSeasons.includes("Spring");
  const coolSeason = bestSeasons.includes("Fall") || bestSeasons.includes("Winter");
  let temperatureRange: string;
  if ((warmSeason && coolSeason) || bestSeasons.includes("Year-round")) {
    temperatureRange = "40–85°F (4–29°C)";
  } else if (warmSeason) {
    temperatureRange = "60–90°F (16–32°C)";
  } else if (coolSeason) {
    temperatureRange = "25–60°F (-4–16°C)";
  } else {
    temperatureRange = "50–75°F (10–24°C)";
  }

  const avgIntensity =
    profiles.reduce((sum, p) => sum + (INTENSITY_RANK[p.product.intensity ?? ""] ?? 2), 0) / profiles.length;
  const hasBaseLayer = secondaries.some((p) => SECONDARY_CATEGORIES.has(p.product.category));

  let longevity: string;
  if (avgIntensity >= 2.6) longevity = hasBaseLayer ? "10-14+ hours" : "8-12 hours";
  else if (avgIntensity >= 1.8) longevity = hasBaseLayer ? "7-9 hours" : "6-8 hours";
  else longevity = hasBaseLayer ? "5-7 hours" : "4-6 hours";

  let projection: string;
  if (avgIntensity >= 2.6) projection = "Bold — projects noticeably, especially in the first few hours.";
  else if (avgIntensity >= 1.8) projection = "Moderate — fills personal space without overwhelming a room.";
  else projection = "Close, intimate — noticeable within arm's length.";

  const reason = reasons.slice(0, 4).join(" ");

  return {
    compatibilityScore: score,
    rawScore,
    matchCategory,
    reason,
    reasons,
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

/** Back-compat wrapper for the existing single-combo analyze endpoint. */
export function analyzeLayering(primary: Product, secondary: Product[]): LayeringAnalysisResult {
  return computeLayeringScore([primary, ...secondary]);
}

const OCCASION_TYPE_LABEL: Record<string, string> = {
  office: "Office",
  casual: "Casual",
  date_night: "Date Night",
  formal: "Formal",
};

const SEASON_TYPE_LABEL: Record<string, string> = {
  summer: "Summer",
  winter: "Winter",
  spring: "Spring",
  fall: "Fall",
};

/**
 * Scores every viable combination in the collection for the requested
 * recommendation type and returns the five highest-scoring results —
 * replacing random selection with a deterministic, explainable ranking.
 */
export function rankRecommendations(
  products: Product[],
  type: RecommendationType,
  limit = 5,
): RankedRecommendation[] {
  const fragrances = products.filter((p) => FRAGRANCE_CATEGORIES.has(p.category));
  const secondaries = products.filter((p) => SECONDARY_CATEGORIES.has(p.category));

  if (type === "signature_scent") {
    const results = fragrances.map((f) => ({
      productIds: [f.id],
      ...computeLayeringScore([f]),
    }));
    return results.sort((a, b) => b.rawScore - a.rawScore).slice(0, limit);
  }

  const candidates: Array<{ result: RankedRecommendation; sortKey: number }> = [];
  const seen = new Set<string>();

  for (const fragrance of fragrances) {
    const options: (Product | null)[] = [null, ...secondaries];
    for (const secondary of options) {
      const combo = secondary ? [fragrance, secondary] : [fragrance];
      const ids = combo.map((p) => p.id).sort((a, b) => a - b);
      const key = ids.join(",");
      if (seen.has(key)) continue;

      const result = computeLayeringScore(combo);
      const ranked: RankedRecommendation = { productIds: ids, ...result };

      if (type === "high_compliment") {
        // Bias toward bolder, more distinctive combinations that tend to
        // draw attention, while still requiring a solid base score.
        if (result.compatibilityScore < 60) continue;
        const strongCount = combo.filter((p) => p.intensity === "strong").length;
        seen.add(key);
        candidates.push({ result: ranked, sortKey: result.rawScore + strongCount * 4 });
      } else if (type in OCCASION_TYPE_LABEL) {
        const label = OCCASION_TYPE_LABEL[type]!;
        if (!result.bestOccasions.includes(label)) continue;
        seen.add(key);
        candidates.push({ result: ranked, sortKey: result.rawScore });
      } else if (type in SEASON_TYPE_LABEL) {
        const label = SEASON_TYPE_LABEL[type]!;
        if (!result.bestSeasons.includes(label) && !result.bestSeasons.includes("Year-round")) continue;
        seen.add(key);
        candidates.push({ result: ranked, sortKey: result.rawScore });
      }
    }
  }

  return candidates
    .sort((a, b) => b.sortKey - a.sortKey)
    .slice(0, limit)
    .map((c) => c.result);
}

/**
 * Generates layering suggestions by pairing complementary product
 * categories (e.g. a fragrance with a base layer like body wash or lotion)
 * that share overlapping scent notes, favoring pairs from different
 * "layers" of a routine so the suggestion reads like a real routine
 * rather than two competing perfumes.
 */
// ---------------------------------------------------------------------------
// Wear Today
// ---------------------------------------------------------------------------
// Turns a short "where are you going / how do you want to smell / what's the
// weather" questionnaire into a scored, explainable recommendation built
// entirely from the user's existing collection and the rule-based engine
// above — no new scoring model, just context-aware weighting on top of it.

export type WearTodayDestination =
  | "office"
  | "casual"
  | "date_night"
  | "formal"
  | "gym"
  | "travel"
  | "staying_home"
  | "custom";

export type WearTodayScentVibe =
  | "fresh_clean"
  | "professional"
  | "confident"
  | "sexy"
  | "warm_cozy"
  | "luxurious"
  | "relaxed"
  | "bold";

export type WearTodayTimeOfDay = "morning" | "afternoon" | "evening" | "night";

export interface WearTodayContext {
  destination: WearTodayDestination;
  customDestination?: string | null;
  scentVibe: WearTodayScentVibe;
  temperatureF: number;
  timeOfDay: WearTodayTimeOfDay;
  /** Product ids to skip as the primary fragrance (used by "try another"). */
  excludeProductIds?: number[];
}

export interface WearTodayRecommendation extends LayeringAnalysisResult {
  productIds: number[];
  confidenceScore: number;
  contextReasons: string[];
  destinationLabel: string;
}

export interface WearTodayResult {
  recommendation: WearTodayRecommendation;
  alternatives: WearTodayRecommendation[];
}

// Every destination maps onto one of the four occasion labels the core
// engine already understands, so gym/travel/staying-home/custom plans still
// benefit from real occasion scoring instead of being ignored.
const DESTINATION_OCCASION_LABEL: Record<WearTodayDestination, string> = {
  office: "Office",
  casual: "Casual",
  date_night: "Date Night",
  formal: "Formal",
  gym: "Casual",
  travel: "Casual",
  staying_home: "Casual",
  custom: "Casual",
};

const DESTINATION_DISPLAY_LABEL: Record<WearTodayDestination, string> = {
  office: "Office",
  casual: "Casual",
  date_night: "Date Night",
  formal: "Formal Event",
  gym: "Gym",
  travel: "Travel",
  staying_home: "Staying Home",
  custom: "Custom",
};

// Which fragrance families read as each "how do you want to smell" vibe.
const SCENT_VIBE_FAMILIES: Record<WearTodayScentVibe, Family[]> = {
  fresh_clean: ["citrus", "fresh", "aquatic", "green"],
  professional: ["citrus", "fresh", "aromatic", "woody"],
  confident: ["woody", "amber", "spicy"],
  sexy: ["musk", "amber", "vanilla", "oud", "spicy"],
  warm_cozy: ["vanilla", "gourmand", "amber", "spicy"],
  luxurious: ["oud", "amber", "leather", "resinous"],
  relaxed: ["aromatic", "green", "musk", "fresh"],
  bold: ["oud", "leather", "tobacco", "spicy", "woody"],
};

const SCENT_VIBE_LABEL: Record<WearTodayScentVibe, string> = {
  fresh_clean: "fresh & clean",
  professional: "professional",
  confident: "confident",
  sexy: "sexy",
  warm_cozy: "warm & cozy",
  luxurious: "luxurious",
  relaxed: "relaxed",
  bold: "bold",
};

/** Rough season a temperature reads as, used to check seasonal fit. */
function temperatureSeason(temperatureF: number): "Winter" | "Fall" | "Spring" | "Summer" {
  if (temperatureF < 45) return "Winter";
  if (temperatureF < 65) return "Fall";
  if (temperatureF < 82) return "Spring";
  return "Summer";
}

const TIME_INTENSITY_PREFERENCE: Record<WearTodayTimeOfDay, string[]> = {
  morning: ["light", "moderate"],
  afternoon: ["light", "moderate"],
  evening: ["moderate", "strong"],
  night: ["moderate", "strong"],
};

/** Sum of family weights (across all products in a stack) that fall inside a target family set. */
function vibeMatchRatio(profiles: ProductProfile[], families: Family[]): number {
  const familySet = new Set(families);
  let matched = 0;
  let total = 0;
  for (const profile of profiles) {
    for (const [family, weight] of Object.entries(profile.weights) as [Family, number][]) {
      total += weight;
      if (familySet.has(family)) matched += weight;
    }
  }
  if (total === 0) return 0;
  return matched / total;
}

/** Scores a candidate stack against the Wear Today context, layered on top of the core compatibility score. */
function scoreAgainstContext(
  products: Product[],
  context: WearTodayContext,
): { analysis: LayeringAnalysisResult; contextScore: number; confidenceScore: number; contextReasons: string[] } {
  const analysis = computeLayeringScore(products);
  const profiles = products.map(profileProduct);
  const reasons: string[] = [];
  let bonus = 0;

  const occasionLabel = DESTINATION_OCCASION_LABEL[context.destination];
  const occasionMatch = analysis.bestOccasions.includes(occasionLabel);
  if (occasionMatch) {
    bonus += 10;
    reasons.push(`Well suited for ${DESTINATION_DISPLAY_LABEL[context.destination]} based on its occasion profile.`);
  } else {
    bonus -= 4;
  }

  const vibeRatio = vibeMatchRatio(profiles, SCENT_VIBE_FAMILIES[context.scentVibe]);
  bonus += vibeRatio * 20;
  if (vibeRatio >= 0.4) {
    reasons.push(`Its dominant notes line up with a ${SCENT_VIBE_LABEL[context.scentVibe]} character.`);
  }

  const tempSeason = temperatureSeason(context.temperatureF);
  const seasonMatch = analysis.bestSeasons.includes(tempSeason) || analysis.bestSeasons.includes("Year-round");
  if (seasonMatch) {
    bonus += 8;
    reasons.push(`Performs well at ${context.temperatureF}°F, in its ${tempSeason.toLowerCase()}-appropriate range.`);
  } else {
    bonus -= 4;
  }

  const avgIntensity =
    products.reduce((sum, p) => sum + (INTENSITY_RANK[p.intensity ?? ""] ?? 2), 0) / products.length;
  const preferred = TIME_INTENSITY_PREFERENCE[context.timeOfDay];
  const preferredRanks = preferred.map((i) => INTENSITY_RANK[i] ?? 2);
  const timeMatch = avgIntensity >= Math.min(...preferredRanks) - 0.4 && avgIntensity <= Math.max(...preferredRanks) + 0.4;
  if (timeMatch) {
    bonus += 6;
    reasons.push(`Its projection fits a ${context.timeOfDay} wear.`);
  } else {
    bonus -= 3;
  }

  const contextScore = analysis.rawScore + bonus;
  const confidenceScore = Math.max(
    5,
    Math.min(
      100,
      Math.round(
        (occasionMatch ? 25 : 8) + vibeRatio * 35 + (seasonMatch ? 25 : 8) + (timeMatch ? 15 : 5),
      ),
    ),
  );

  return { analysis, contextScore, confidenceScore, contextReasons: reasons };
}

/**
 * Builds the best fragrance + optional body spray + optional beard oil/balm
 * stack for a given context, plus two runner-up alternatives — using only
 * products already in the collection.
 */
export function getWearTodayRecommendations(
  products: Product[],
  context: WearTodayContext,
): WearTodayResult | null {
  const exclude = new Set(context.excludeProductIds ?? []);
  const fragrances = products.filter((p) => FRAGRANCE_CATEGORIES.has(p.category) && !exclude.has(p.id));
  const bodySprayOptions = products.filter((p) => ["body_wash", "lotion", "cream"].includes(p.category));
  const beardOptions = products.filter((p) => ["beard_oil", "beard_butter", "beard_balm"].includes(p.category));

  if (fragrances.length === 0) return null;

  // Rank solo fragrances against context first so we don't have to evaluate
  // the full spray x beard cartesian product for every candidate.
  const soloRanked = fragrances
    .map((fragrance) => ({ fragrance, ...scoreAgainstContext([fragrance], context) }))
    .sort((a, b) => b.contextScore - a.contextScore);

  const shortlist = soloRanked.slice(0, Math.min(8, soloRanked.length));

  const built = shortlist.map(({ fragrance }) => {
    const bestSecondary = (options: Product[]) => {
      if (options.length === 0) return null;
      const scored = options
        .map((option) => ({ option, result: computeLayeringScore([fragrance, option]) }))
        .sort((a, b) => b.result.rawScore - a.result.rawScore);
      const best = scored[0]!;
      return best.result.compatibilityScore >= 65 ? best.option : null;
    };

    const spray = bestSecondary(bodySprayOptions);
    const beard = bestSecondary(beardOptions);
    const stack = [fragrance, spray, beard].filter((p): p is Product => Boolean(p));

    return { stack, ...scoreAgainstContext(stack, context) };
  });

  built.sort((a, b) => b.contextScore - a.contextScore);

  const toRecommendation = (entry: (typeof built)[number]): WearTodayRecommendation => ({
    productIds: entry.stack.map((p) => p.id),
    ...entry.analysis,
    confidenceScore: entry.confidenceScore,
    contextReasons: entry.contextReasons,
    destinationLabel:
      context.destination === "custom" && context.customDestination
        ? context.customDestination
        : DESTINATION_DISPLAY_LABEL[context.destination],
  });

  const [top, ...rest] = built;
  if (!top) return null;

  return {
    recommendation: toRecommendation(top),
    alternatives: rest.slice(0, 2).map(toRecommendation),
  };
}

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
