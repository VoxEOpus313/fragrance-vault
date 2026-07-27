import React, { useEffect, useState } from "react"
import { useLocation } from "wouter"
import { useCreateProduct, ProductCategory, ProductInputIntensity } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Save, Sparkles, Plus, X, Search, CheckCheck, GitMerge, AlertCircle } from "lucide-react"
import { Link } from "wouter"
import { formatCategory } from "@/lib/utils"

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
interface LookupResult {
  topNotes: string[]
  midNotes: string[]
  baseNotes: string[]
  notes: string[]
  suggestedIntensity?: string
  confidence: "found" | "approximate" | "unknown"
}

/* ─────────────────────────────────────────────
   Note suggestion panel
───────────────────────────────────────────── */
function NoteSuggestionPanel({
  result,
  onAccept,
  onMerge,
  onDismiss,
}: {
  result: LookupResult
  onAccept: (notes: string[]) => void
  onMerge: (notes: string[]) => void
  onDismiss: () => void
}) {
  const confidenceMeta = {
    found:       { label: "Exact match",    color: "text-emerald-600",  bg: "bg-emerald-50",  border: "border-emerald-200" },
    approximate: { label: "Approximate",    color: "text-amber-600",    bg: "bg-amber-50",    border: "border-amber-200"   },
    unknown:     { label: "Not found",      color: "text-muted-foreground", bg: "bg-muted", border: "border-border" },
  }[result.confidence]

  const hasNotes = result.notes.length > 0

  const NoteGroup = ({ label, notes, dot }: { label: string; notes: string[]; dot: string }) => {
    if (!notes.length) return null
    return (
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <div className="flex flex-wrap gap-1.5">
          {notes.map(n => (
            <span key={n} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${confidenceMeta.bg} ${confidenceMeta.border} text-foreground`}>
              <span className={`w-1.5 h-1.5 rounded-full ${dot} shrink-0`} />
              {n}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-xl border-2 ${confidenceMeta.border} bg-card overflow-hidden`}>
      {/* Header */}
      <div className={`px-5 py-3 flex items-center justify-between gap-3 ${confidenceMeta.bg} border-b ${confidenceMeta.border}`}>
        <div className="flex items-center gap-2">
          <Sparkles size={15} className={confidenceMeta.color} />
          <span className={`text-sm font-semibold ${confidenceMeta.color}`}>
            {confidenceMeta.label}
          </span>
          {result.suggestedIntensity && (
            <span className="text-xs text-muted-foreground">
              · suggested intensity: <strong className="text-foreground capitalize">{result.suggestedIntensity}</strong>
            </span>
          )}
        </div>
        <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground transition-colors rounded-full p-0.5">
          <X size={14} />
        </button>
      </div>

      {/* Notes */}
      <div className="px-5 py-4 space-y-4">
        {!hasNotes ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle size={15} />
            No notes found for this fragrance. Try adding a brand name.
          </div>
        ) : (
          <>
            <NoteGroup label="Top notes"  notes={result.topNotes}  dot="bg-amber-400" />
            <NoteGroup label="Heart notes" notes={result.midNotes}  dot="bg-rose-400" />
            <NoteGroup label="Base notes" notes={result.baseNotes} dot="bg-violet-500" />
          </>
        )}
      </div>

      {/* Actions */}
      {hasNotes && (
        <div className="px-5 py-3 bg-muted/40 border-t border-border flex flex-wrap gap-2">
          <Button size="sm" onClick={() => onAccept(result.notes)} className="gap-1.5">
            <CheckCheck size={13} /> Use these notes
          </Button>
          <Button size="sm" variant="secondary" onClick={() => onMerge(result.notes)} className="gap-1.5">
            <GitMerge size={13} /> Merge with existing
          </Button>
          <Button size="sm" variant="ghost" onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────
   Main page
───────────────────────────────────────────── */
export default function AddProduct() {
  const [, setLocation] = useLocation()
  const { toast } = useToast()
  const createProduct = useCreateProduct()

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    category: ProductCategory.perfume as ProductCategory,
    intensity: "moderate" as ProductInputIntensity,
    volumeMl: "",
    amountRemainingPercent: "100",
    price: "",
    personalNotes: ""
  })

  const [notes, setNotes] = useState<string[]>([])
  const [currentNote, setCurrentNote] = useState("")

  // Lookup state
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null)
  const [isLookingUp, setIsLookingUp] = useState(false)

  const handleAddNote = (e?: React.KeyboardEvent | React.MouseEvent) => {
    if (e && 'key' in e && e.key !== 'Enter') return
    e?.preventDefault()
    const trimmed = currentNote.trim()
    if (trimmed && !notes.includes(trimmed)) {
      setNotes([...notes, trimmed])
      setCurrentNote("")
    }
  }

  const removeNote = (noteToRemove: string) => {
    setNotes(notes.filter(n => n !== noteToRemove))
  }

  const handleLookup = async () => {
    if (!formData.name.trim()) {
      toast({ title: "Enter a fragrance name first", variant: "destructive" })
      return
    }
    setIsLookingUp(true)
    setLookupResult(null)
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/fragrance-lookup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.name.trim(), brand: formData.brand.trim() || undefined }),
      })
      if (!res.ok) throw new Error("Lookup failed")
      const data: LookupResult = await res.json()
      setLookupResult(data)
      if (data.confidence === "unknown") {
        toast({ title: "Fragrance not found", description: "Try adding the brand name for a better match." })
      }
    } catch {
      toast({ title: "Lookup failed", description: "Could not reach the AI. Try again.", variant: "destructive" })
    } finally {
      setIsLookingUp(false)
    }
  }

  const handleAcceptNotes = (incoming: string[]) => {
    setNotes(incoming)
    setLookupResult(null)
    if (lookupResult?.suggestedIntensity) {
      const valid = ["light", "moderate", "strong"]
      if (valid.includes(lookupResult.suggestedIntensity)) {
        setFormData(f => ({ ...f, intensity: lookupResult!.suggestedIntensity as ProductInputIntensity }))
      }
    }
  }

  const handleMergeNotes = (incoming: string[]) => {
    setNotes(prev => [...prev, ...incoming.filter(n => !prev.includes(n))])
    setLookupResult(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.brand || !formData.category) {
      toast({
        title: "Missing fields",
        description: "Please fill out the name, brand, and category.",
        variant: "destructive"
      })
      return
    }

    createProduct.mutate({
      data: {
        name: formData.name,
        brand: formData.brand,
        category: formData.category,
        intensity: formData.intensity,
        volumeMl: formData.volumeMl ? Number(formData.volumeMl) : null,
        amountRemainingPercent: Number(formData.amountRemainingPercent),
        price: formData.price ? Number(formData.price) : null,
        personalNotes: formData.personalNotes || null,
        notes: notes.length > 0 ? notes : undefined
      }
    }, {
      onSuccess: (data) => {
        toast({
          title: "Added to collection",
          description: `${data.name} by ${data.brand} has been added.`,
        })
        setLocation(`/collection/${data.id}`)
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not add product to the collection.",
          variant: "destructive"
        })
      }
    })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center gap-4">
        <Link href="/collection">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft size={18} />
          </Button>
        </Link>
        <div className="space-y-1">
          <h1 className="text-3xl font-serif text-foreground">Add to Vincere</h1>
          <p className="text-muted-foreground text-sm">Catalog a new addition to your collection.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="overflow-hidden border-border/60">
          <div className="bg-primary/5 p-6 border-b border-border/50 flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center shrink-0">
              <Sparkles className="text-primary w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-xl mb-1">Essential Details</h3>
              <p className="text-sm text-muted-foreground">The core identity of this fragrance.</p>
            </div>
          </div>
          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="brand">Brand / Perfumer <span className="text-destructive">*</span></Label>
                <Input
                  id="brand"
                  placeholder="e.g. Tom Ford, Le Labo"
                  value={formData.brand}
                  onChange={(e) => setFormData({...formData, brand: e.target.value})}
                  className="font-medium"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="name">Product Name <span className="text-destructive">*</span></Label>
                <Input
                  id="name"
                  placeholder="e.g. Oud Wood, Santal 33"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="font-medium font-serif text-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <Label htmlFor="category">Category <span className="text-destructive">*</span></Label>
                <select
                  id="category"
                  className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value as ProductCategory})}
                >
                  {Object.values(ProductCategory).map(cat => (
                    <option key={cat} value={cat}>{formatCategory(cat)}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <Label htmlFor="volume">Volume (ml)</Label>
                <Input
                  id="volume"
                  type="number"
                  placeholder="e.g. 50"
                  value={formData.volumeMl}
                  onChange={(e) => setFormData({...formData, volumeMl: e.target.value})}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="amount">Remaining (%)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.amountRemainingPercent}
                  onChange={(e) => setFormData({...formData, amountRemainingPercent: e.target.value})}
                />
              </div>
            </div>

            {/* ── Scent Profile ── */}
            <div className="pt-6 border-t border-border/50 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-serif text-xl">Scent Profile & Notes</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLookup}
                  disabled={isLookingUp || !formData.name.trim()}
                  className="gap-2 shrink-0"
                >
                  {isLookingUp ? (
                    <>
                      <span className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                      Looking up…
                    </>
                  ) : (
                    <>
                      <Search size={13} />
                      Look up notes
                    </>
                  )}
                </Button>
              </div>

              {/* AI suggestion panel */}
              {lookupResult && (
                <NoteSuggestionPanel
                  result={lookupResult}
                  onAccept={handleAcceptNotes}
                  onMerge={handleMergeNotes}
                  onDismiss={() => setLookupResult(null)}
                />
              )}

              <div className="space-y-4">
                <Label>Intensity</Label>
                <div className="flex gap-4">
                  {['light', 'moderate', 'strong'].map((level) => (
                    <label key={level} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="intensity"
                        value={level}
                        checked={formData.intensity === level}
                        onChange={(e) => setFormData({...formData, intensity: e.target.value as ProductInputIntensity})}
                        className="accent-primary"
                      />
                      <span className="capitalize text-sm">{level}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="notes">Olfactory Notes</Label>
                <div className="flex gap-2">
                  <Input
                    id="notes"
                    placeholder="e.g. Bergamot, Sandalwood…"
                    value={currentNote}
                    onChange={(e) => setCurrentNote(e.target.value)}
                    onKeyDown={handleAddNote}
                  />
                  <Button type="button" variant="secondary" onClick={handleAddNote}>
                    <Plus size={16} />
                  </Button>
                </div>
                {notes.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {notes.map(note => (
                      <span key={note} className="inline-flex items-center gap-1 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                        {note}
                        <button type="button" onClick={() => removeNote(note)} className="hover:text-destructive hover:bg-destructive/10 rounded-full p-0.5">
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── Personal Impressions ── */}
            <div className="pt-6 border-t border-border/50 space-y-4">
              <h3 className="font-serif text-xl mb-4">Personal Impressions</h3>
              <div className="space-y-3">
                <Label htmlFor="personalNotes">Journal / Memories</Label>
                <Textarea
                  id="personalNotes"
                  placeholder="How does this scent make you feel? When do you wear it?"
                  className="min-h-[120px] resize-y"
                  value={formData.personalNotes}
                  onChange={(e) => setFormData({...formData, personalNotes: e.target.value})}
                />
              </div>
            </div>

          </CardContent>

          <div className="p-6 bg-muted/30 border-t border-border/50 flex justify-end gap-4">
            <Link href="/collection">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" disabled={createProduct.isPending} className="min-w-[120px]">
              {createProduct.isPending ? "Saving…" : <><Save size={16} className="mr-2" /> Save to Collection</>}
            </Button>
          </div>
        </Card>
      </form>
    </div>
  )
}
