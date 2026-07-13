---
name: Rule-based "AI" features
description: This fragrance-collection app labels deterministic, rule-based scent-matching logic as "AI" features rather than calling an LLM.
---

The app already had an "AI Suggestions" tab (note-overlap + category-order heuristics) before any LLM integration existed. When asked to add another "AI"-branded feature (e.g. "AI Layering Studio" compatibility analysis), the existing convention is a deterministic algorithm — not a real model call.

**Why:** Matches the established product pattern, keeps latency low for interactive/random ("Surprise Me"-style) generation, and avoids disproportionate new infra (LLM package, secrets, billing) for what the rest of the app already treats as templated logic.

**How to apply:** When a request says "AI" but doesn't explicitly ask for genuine LLM-generated reasoning, default to extending the existing rule-based helpers (e.g. note-family overlap scoring) instead of wiring an LLM integration. If the user later wants real generative reasoning, that's a distinct scope change worth confirming with them first.
