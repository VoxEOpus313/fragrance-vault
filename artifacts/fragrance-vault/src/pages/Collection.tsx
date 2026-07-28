import React, { useState } from "react"
import { useListProducts, ProductCategory } from "@workspace/api-client-react"
import { Link } from "wouter"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, FilterX } from "lucide-react"
import { formatCategory, formatVolume } from "@/lib/utils"

const PURPLE       = "rgba(167,139,250,1)"
const PURPLE_DIM   = "rgba(167,139,250,0.65)"
const PURPLE_FAINT = "rgba(167,139,250,0.35)"
const CARD_BG      = "#4c4c58"
const CARD_BORDER  = "rgba(167,139,250,0.18)"
const CARD_BORDER_HOVER = "rgba(167,139,250,0.45)"

export default function Collection() {
  const [search, setSearch]     = useState("")
  const [category, setCategory] = useState<ProductCategory | "">("")

  const { data: products, isLoading } = useListProducts({
    search:   search || undefined,
    category: category || undefined,
  })

  const categories = Object.values(ProductCategory)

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
            Browse your entire fragrance wardrobe.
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
      ) : products?.length === 0 ? (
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
          {products?.map((product, i) => (
            <Link key={product.id} href={`/collection/${product.id}`}>
              <div
                className="group relative rounded-xl overflow-hidden h-full flex flex-col cursor-pointer transition-all duration-300"
                style={{
                  background: CARD_BG,
                  border: `1px solid ${CARD_BORDER}`,
                  animationDelay: `${i * 50}ms`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = CARD_BORDER_HOVER)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = CARD_BORDER)}
              >
                {/* Top accent bar on hover */}
                <div
                  className="absolute top-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(to right, ${PURPLE}, transparent)` }}
                />

                <div className="p-6 flex flex-col h-full">
                  {/* Category badge + low stock */}
                  <div className="flex justify-between items-start mb-4">
                    <span
                      className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full"
                      style={{
                        background: "rgba(139,92,246,0.15)",
                        border: `1px solid ${PURPLE_FAINT}`,
                        color: PURPLE,
                      }}
                    >
                      {formatCategory(product.category)}
                    </span>
                    {product.amountRemainingPercent <= 20 && (
                      <span
                        className="text-xs font-medium px-2 py-1 rounded-full"
                        style={{
                          background: "rgba(239,68,68,0.12)",
                          color: "rgba(252,165,165,0.9)",
                        }}
                      >
                        Low Stock
                      </span>
                    )}
                  </div>

                  {/* Name + brand */}
                  <div className="flex-1">
                    <h3
                      className="text-2xl font-serif leading-tight mb-1 transition-colors"
                      style={{ color: PURPLE }}
                    >
                      {product.name}
                    </h3>
                    <p className="text-sm font-medium mb-4" style={{ color: PURPLE_DIM }}>
                      {product.brand}
                    </p>

                    {/* Notes */}
                    {product.notes && product.notes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-auto">
                        {product.notes.slice(0, 3).map((note, idx) => (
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
                        {product.notes.length > 3 && (
                          <span
                            className="text-xs px-2 py-0.5 rounded"
                            style={{ background: "rgba(139,92,246,0.1)", color: PURPLE_DIM }}
                          >
                            +{product.notes.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div
                    className="mt-6 pt-4 flex items-center justify-between text-sm"
                    style={{
                      borderTop: `1px solid ${PURPLE_FAINT}`,
                      color: PURPLE_DIM,
                    }}
                  >
                    <span>{formatVolume(product.volumeMl)}</span>
                    <span>{product.amountRemainingPercent}% left</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
