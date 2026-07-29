/**
 * Seed the fragrance collection from the user's Claude-exported HTML.
 * Run: node scripts/seed-collection.mjs
 */

import { readFileSync } from "fs";
import { createRequire } from "module";

const API = "http://localhost:8080/api";

// ─── Format → category + intensity ───────────────────────────────────────────
const FMT_MAP = {
  // Bath & Body Works
  "BBW Shower Gel":          { category: "body_wash",    intensity: "light"    },
  "BBW Body Wash":           { category: "body_wash",    intensity: "light"    },
  "Shower Gel":              { category: "body_wash",    intensity: "light"    },
  "BBW Body Lotion":         { category: "lotion",       intensity: "light"    },
  "Body Lotion":             { category: "lotion",       intensity: "light"    },
  "BBW Body Cream":          { category: "cream",        intensity: "light"    },
  "BBW Body Butter":         { category: "cream",        intensity: "light"    },
  "BBW Body Spray":          { category: "cologne",      intensity: "light"    },
  "BBW Fine Fragrance Mist": { category: "cologne",      intensity: "light"    },
  "BBW Cologne":             { category: "cologne",      intensity: "moderate" },
  "BBW EDP":                 { category: "perfume",      intensity: "strong"   },
  // Standard fragrance formats
  "EDT":                     { category: "cologne",      intensity: "moderate" },
  "EDP":                     { category: "perfume",      intensity: "strong"   },
  "Cologne":                 { category: "cologne",      intensity: "moderate" },
  "Extrait de Parfum":       { category: "perfume",      intensity: "strong"   },
  "Fragrance Oil":           { category: "perfume",      intensity: "strong"   },
  "Body Spray":              { category: "cologne",      intensity: "light"    },
  // Fable Beard Co.
  "Fable Beard Oil":         { category: "beard_oil",    intensity: "moderate" },
  "Fable Beard Butter":      { category: "beard_butter", intensity: "moderate" },
  "Fable Beard Balm":        { category: "beard_balm",   intensity: "moderate" },
  "Fable Cologne":           { category: "cologne",      intensity: "moderate" },
  // Fable Beauty
  "Fable Beauty Perfume":    { category: "perfume",      intensity: "strong"   },
  "Fable Beauty Hair Oil":   { category: "lotion",       intensity: "light"    },
  "Fable Beauty Body Cream": { category: "cream",        intensity: "light"    },
};

// ─── Parse DATA array from HTML ───────────────────────────────────────────────
const html = readFileSync(
  "attached_assets/Pasted--DOCTYPE-html-html-lang-en-head-meta-charset-UTF-8-meta_1785336266180.txt",
  "utf8"
);

const start = html.indexOf("const DATA = [");
const end   = html.indexOf("];", start) + 2;
const raw   = html.slice(start + "const DATA = ".length, end);

let DATA;
try {
  // Safe eval in module scope — only used locally in this seed script
  DATA = (new Function(`return ${raw}`))();
} catch (e) {
  console.error("Failed to parse DATA:", e.message);
  process.exit(1);
}

console.log(`Parsed ${DATA.length} source entries from HTML`);

// ─── Expand entries × formats ─────────────────────────────────────────────────
const rows = [];

for (const frag of DATA) {
  const formats = (frag.format || "").split("|").map(f => f.trim()).filter(Boolean);

  // Combine top / mid / base into a flat notes array
  const notesSrc = [frag.top, frag.mid, frag.base]
    .filter(Boolean)
    .join(", ");
  const notes = notesSrc
    .split(",")
    .map(n => n.trim())
    .filter(n => n.length > 0);

  for (const fmt of formats) {
    const mapped = FMT_MAP[fmt];
    if (!mapped) {
      console.warn(`  ⚠ Unknown format "${fmt}" for "${frag.name}" — skipping`);
      continue;
    }

    rows.push({
      name:                  frag.name,
      brand:                 frag.brand,
      category:              mapped.category,
      intensity:             mapped.intensity,
      notes:                 notes.length > 0 ? notes : undefined,
      amountRemainingPercent: 100,
    });
  }
}

console.log(`Expanded to ${rows.length} product rows`);

// ─── Clear existing products ──────────────────────────────────────────────────
async function clearExisting() {
  const existing = await fetch(`${API}/products`).then(r => r.json()).catch(() => []);
  const list = Array.isArray(existing) ? existing : (existing?.data ?? []);
  console.log(`Deleting ${list.length} existing products…`);
  for (const p of list) {
    await fetch(`${API}/products/${p.id}`, { method: "DELETE" });
  }
  console.log("Existing products cleared.");
}

// ─── Insert all rows ──────────────────────────────────────────────────────────
async function insertAll() {
  let ok = 0, fail = 0;
  for (const row of rows) {
    const res = await fetch(`${API}/products`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(row),
    });
    if (res.ok) {
      ok++;
    } else {
      const err = await res.text();
      console.error(`  ✗ ${row.name} (${row.category}): ${res.status} ${err}`);
      fail++;
    }
  }
  return { ok, fail };
}

// ─── Run ──────────────────────────────────────────────────────────────────────
await clearExisting();
console.log("Inserting products…");
const { ok, fail } = await insertAll();
console.log(`\nDone. ✓ ${ok} inserted, ✗ ${fail} failed.`);
