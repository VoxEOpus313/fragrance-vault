---
name: Rank-then-cap score ties
description: When a 0-100 rule-based score is clamped for display, ranking/top-N selection must sort by the unclamped raw score, not the clamped one.
---

Rule-based scoring engines that sum many small bonuses (shared attributes, category affinities, etc.) easily blow past a display cap (e.g. 100) once several bonuses stack, so many genuinely different candidates all clamp to the same displayed score (e.g. 100). If a "top 5" / ranking feature sorts by the clamped score, ties collapse and the ordering becomes arbitrary (effectively iteration order), undermining the "these are the best" claim.

**Why:** Discovered while building a fragrance-layering recommendation engine — most fragrance pairs share a common top note (citrus) plus one or two family-affinity bonuses, so a large fraction of pairs hit the 100 cap and "top 5" picks were arbitrary until this was fixed.

**How to apply:** Keep an internal unclamped/unrounded raw score alongside the public clamped score. Use the raw score only for sorting/ranking and tie-breaking; keep the clamped score for display. Don't try to prevent saturation by shrinking bonus weights — that just trades one arbitrary cutoff for another.
