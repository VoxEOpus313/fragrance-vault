---
name: JSX generic component babel parse error
description: TSX files reject generic type params on function components in JSX position — workaround for reusable typed components.
---

## Rule
Do not write generic type parameters directly on components used inside JSX. Babel/esbuild's TSX parser sees `<Component<T> />` and fails to parse.

**Why:** The `<T>` before the component opening tag is ambiguous in TSX — the parser cannot tell if it is a JSX open tag or a TypeScript generic. This is a known TSX parser limitation, not a TypeScript issue.

**How to apply:**
When you need a "generic" reusable component (e.g. `OptionGrid<T>`), pick one of these:
1. Type the value prop as `string` (or another concrete type) and use `as` casts at each call site.
2. Create a typed wrapper component per use case.
3. Use a render prop or factory function outside of JSX.

Never write `<OptionGrid<string> options={...} />` — it will cause a babel/esbuild parse error even if TypeScript itself accepts it.
