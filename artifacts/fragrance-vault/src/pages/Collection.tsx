import React, { useState, useMemo } from "react"
import { useListProducts, ProductCategory, ProductGender } from "@workspace/api-client-react"
import { Link, useSearch } from "wouter"
import { Button } from "@/components/ui/button"
import { Search, Plus, FilterX } from "lucide-react"
import { formatCategory } from "@/lib/utils"

const PURPLE            = "rgba(167,139,250,1)"
const PURPLE_DIM        = "rgba(167,139,250,0.65)"
const PURPLE_FAINT      = "rgba(167,139,250,0.35)"
const CARD_BG           = "#4c4c58"
const CARD_BORDER       = "rgba(167,139,250,0.18)"
const CARD_BORDER_HOVER = "rgba(167,139,250,0.45)"

// Category → short display label for the chip
const CAT_LABEL: Record<string, string> = {
  perfume:      "Perfume",
  cologne:      "Cologne",
  body_wash:    "Body Wash",
  lotion:       "Lotion",
  cream:        "Cream",
  beard_oil:    "Beard Oil",
  beard_butter: "Beard Butter",
  beard_balm:   "Beard Balm",
}

type Product = {
  id: number
  name: string
  brand: string
  category: string
  notes: string[]
  amountRemainingPercent: number
  intensity?: string | null
}

type Group = {
  key: string
  name: string
  brand: string
  notes: string[]
  variants: Product[]
}

function groupProducts(products: Product[]): Group[] {
  const map = new Map<string, Group>()
  for (const p of products) {
    const key = `${p.brand}|||${p.name}`
    if (!map.has(key)) {
      map.set(key, { key, name: p.name, brand: p.brand, notes: p.notes, variants: [] })
    }
    map.get(key)!.variants.push(p)
  }
  return Array.from(map.values())
}

export default function Collection() {
  const [search, setSearch]     = useState("")
  const [category, setCategory] = useState<ProductCategory | "">("")

  // Gender comes from the URL (?gender=male|female|unisex) set by WardrobeEntrance
  const searchStr = useSearch()
  const urlGender = new URLSearchParams(searchStr).get("gender") as ProductGender | null

  const { data: products, isLoading } = useListProducts({
    search:   search || undefined,
    category: category || undefined,
    gender:   urlGender || undefined,
  })

  const groups = useMemo(() => groupProducts((products ?? []) as Product[]), [products])

  const BEARD_CATS = new Set(["beard_oil", "beard_butter", "beard_balm"])
  const categories = Object.values(ProductCategory).filter(
    (cat) => urlGender === "female" ? !BEARD_CATS.has(cat) : true
  )

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header ── */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1
            className="text-4xl md:text-5xl font-serif tracking-tight"
            style={{ color: PURPLE }}
          >
            The Collection
          </h1>
          <p className="text-lg" style={{ color: PURPLE_DIM }}>
            {isLoading ? "Loading…" : `${groups.length} fragrance${groups.length !== 1 ? "s" : ""} in your wardrobe.`}
          </p>
        </div>
        <Link href="/add">
          <Button
            className="shrink-0 flex items-center gap-2"
            style={{
              background: "rgba(139,92,246,0.2)",
              border: `1px solid ${PURPLE_FAINT}`,
              color: PURPLE,
            }}
          >
            <Plus size={16} /> Add Product
          </Button>
        </Link>
      </header>

      {/* ── Search / filter bar ── */}
      <div
        className="flex flex-col md:flex-row gap-4 items-center p-4 rounded-lg"
        style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
      >
        <div className="relative w-full md:w-96 shrink-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2"
            size={18}
            style={{ color: PURPLE_DIM }}
          />
          <input
            placeholder="Search by name, brand, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 w-full h-10 rounded-md px-3 text-sm outline-none focus:ring-2"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: `1px solid ${CARD_BORDER}`,
              color: PURPLE,
              caretColor: PURPLE,
            }}
          />
        </div>

        <div className="w-full flex-1 flex flex-wrap gap-2 items-center md:justify-end">
          {["" as const, ...categories].map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat || "__all"}
                onClick={() => setCategory(cat)}
                className="text-sm py-1 px-3 rounded-full transition-all duration-150"
                style={{
                  background: active ? "rgba(139,92,246,0.25)" : "transparent",
                  border: `1px solid ${active ? PURPLE_DIM : PURPLE_FAINT}`,
                  color: active ? PURPLE : PURPLE_DIM,
                }}
              >
                {cat ? formatCategory(cat) : "All"}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Grid ── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-48 rounded-lg animate-pulse"
              style={{ background: CARD_BG }}
            />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 text-center rounded-lg border border-dashed"
          style={{ borderColor: PURPLE_FAINT, background: CARD_BG }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ background: "rgba(139,92,246,0.12)" }}
          >
            <FilterX size={32} style={{ color: PURPLE_DIM }} />
          </div>
          <h3 className="text-xl font-serif mb-2" style={{ color: PURPLE }}>
            No products found
          </h3>
          <p className="mb-6 max-w-sm text-sm" style={{ color: PURPLE_DIM }}>
            {search || category
              ? "Try adjusting your filters or search terms."
              : "Your collection is empty. Start adding your favourite scents."}
          </p>
          {search || category ? (
            <button
              onClick={() => { setSearch(""); setCategory("") }}
              className="px-4 py-2 rounded-full text-sm"
              style={{ border: `1px solid ${PURPLE_FAINT}`, color: PURPLE }}
            >
              Clear Filters
            </button>
          ) : (
            <Link href="/add">
              <button
                className="px-4 py-2 rounded-full text-sm"
                style={{ background: "rgba(139,92,246,0.2)", border: `1px solid ${PURPLE_FAINT}`, color: PURPLE }}
              >
                Add Your First Product
              </button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group, i) => (
            <GroupCard key={group.key} group={group} index={i} activeCategory={category} />
          ))}
        </div>
      )}
    </div>
  )
}

function GroupCard({
  group,
  index,
  activeCategory,
}: {
  group: Group
  index: number
  activeCategory: string
}) {
  return (
    <div
      className="group relative rounded-xl overflow-hidden flex flex-col transition-all duration-300"
      style={{
        background: CARD_BG,
        border: `1px solid ${CARD_BORDER}`,
        animationDelay: `${index * 40}ms`,
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = CARD_BORDER_HOVER)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = CARD_BORDER)}
    >
      {/* Top accent bar on hover */}
      <div
        className="absolute top-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(to right, ${PURPLE}, transparent)` }}
      />

      <div className="p-6 flex flex-col gap-4">
        {/* Name + brand */}
        <div>
          <h3
            className="text-2xl font-serif leading-tight mb-0.5"
            style={{ color: PURPLE }}
          >
            {group.name}
          </h3>
          <p className="text-sm font-medium" style={{ color: PURPLE_DIM }}>
            {group.brand}
          </p>
        </div>

        {/* Notes */}
        {group.notes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {group.notes.slice(0, 4).map((note, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: "rgba(139,92,246,0.1)",
                  color: PURPLE_DIM,
                }}
              >
                {note}
              </span>
            ))}
            {group.notes.length > 4 && (
              <span
                className="text-xs px-2 py-0.5 rounded"
                style={{ background: "rgba(139,92,246,0.1)", color: PURPLE_DIM }}
              >
                +{group.notes.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Format chips — one per category, links to that product's detail */}
        <div
          className="pt-3 flex flex-wrap gap-2"
          style={{ borderTop: `1px solid ${PURPLE_FAINT}` }}
        >
          {/* Deduplicate by category — keep the first variant of each */}
          {Array.from(
            group.variants.reduce((map, v) => {
              if (!map.has(v.category)) map.set(v.category, v)
              return map
            }, new Map<string, Product>()).values()
          ).map((v) => {
            const isActive = activeCategory === v.category
            const isLow    = v.amountRemainingPercent <= 20
            return (
              <Link key={v.id} href={`/collection/${v.id}`}>
                <span
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full cursor-pointer transition-all duration-150"
                  style={{
                    background: isActive
                      ? "rgba(139,92,246,0.3)"
                      : "rgba(139,92,246,0.1)",
                    border: `1px solid ${isActive ? PURPLE_DIM : PURPLE_FAINT}`,
                    color: isActive ? PURPLE : PURPLE_DIM,
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = "rgba(139,92,246,0.25)"
                    el.style.borderColor = PURPLE_DIM
                    el.style.color = PURPLE
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = isActive ? "rgba(139,92,246,0.3)" : "rgba(139,92,246,0.1)"
                    el.style.borderColor = isActive ? PURPLE_DIM : PURPLE_FAINT
                    el.style.color = isActive ? PURPLE : PURPLE_DIM
                  }}
                >
                  {CAT_LABEL[v.category] ?? formatCategory(v.category)}
                  {isLow && (
                    <span
                      className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{ background: "rgba(252,165,165,0.9)" }}
                    />
                  )}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
