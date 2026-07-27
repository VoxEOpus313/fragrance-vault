import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/fragrance-lookup", async (req, res) => {
  const { name, brand } = req.body as { name?: string; brand?: string };

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    res.status(400).json({ error: "name is required" });
    return;
  }

  const fragranceName = name.trim();
  const fragranceBrand = brand?.trim() ?? "";

  const prompt = `You are a fragrance expert database. Look up the olfactory notes for the fragrance "${fragranceName}"${fragranceBrand ? ` by ${fragranceBrand}` : ""}.

Return a JSON object with this exact shape:
{
  "topNotes": ["note1", "note2"],
  "midNotes": ["note1", "note2"],
  "baseNotes": ["note1", "note2"],
  "notes": ["all", "notes", "combined", "flat"],
  "suggestedIntensity": "light" | "moderate" | "strong",
  "confidence": "found" | "approximate" | "unknown"
}

Rules:
- "found": you have reliable knowledge of this specific fragrance's composition
- "approximate": the fragrance exists but you are not certain of all notes
- "unknown": you cannot identify this fragrance — return empty arrays and omit suggestedIntensity
- "notes" must be the union of topNotes + midNotes + baseNotes, deduplicated
- Note names should be title-cased, e.g. "Bergamot", "Sandalwood", "Oud"
- Return ONLY the JSON object, no markdown, no explanation`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-luna",
      max_completion_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = completion.choices[0]?.message?.content ?? "";

    let parsed: {
      topNotes: string[];
      midNotes: string[];
      baseNotes: string[];
      notes: string[];
      suggestedIntensity?: string;
      confidence: "found" | "approximate" | "unknown";
    };

    try {
      // Strip any accidental markdown fences
      const json = raw.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();
      parsed = JSON.parse(json);
    } catch {
      // Fallback: return unknown
      parsed = { topNotes: [], midNotes: [], baseNotes: [], notes: [], confidence: "unknown" };
    }

    // Sanitise: ensure arrays
    const topNotes = Array.isArray(parsed.topNotes) ? parsed.topNotes : [];
    const midNotes = Array.isArray(parsed.midNotes) ? parsed.midNotes : [];
    const baseNotes = Array.isArray(parsed.baseNotes) ? parsed.baseNotes : [];
    const notes = Array.isArray(parsed.notes) && parsed.notes.length > 0
      ? parsed.notes
      : [...new Set([...topNotes, ...midNotes, ...baseNotes])];
    const confidence = ["found", "approximate", "unknown"].includes(parsed.confidence)
      ? parsed.confidence
      : "unknown";

    res.json({
      topNotes,
      midNotes,
      baseNotes,
      notes,
      suggestedIntensity: parsed.suggestedIntensity ?? undefined,
      confidence,
    });
  } catch (err) {
    req.log?.error({ err }, "fragrance-lookup failed");
    res.status(500).json({ error: "Lookup failed" });
  }
});

export default router;
