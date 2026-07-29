import React, { useMemo, useState } from "react"
import {
  useListProducts,
  useAnalyzeLayering,
  useCreateCombo,
  useGetLayeringRecommendations,
  type LayeringAnalysis,
  type Product,
  type RecommendationType,
} from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ProductCombobox } from "@/components/layering/ProductCombobox"
import { cn } from "@/lib/utils"
import {
  Sparkles,
  Wand2,
  Save,
  Gauge,
  Thermometer,
  Clock,
  Radio,
  CalendarDays,
  MapPin,
  Check,
  AlertTriangle,
  Briefcase,
  Coffee,
  Heart,
  Shirt,
  Sun,
  Snowflake,
  Flower2,
  Leaf,
  ThumbsUp,
  Fingerprint,
} from "lucide-react"

const FRAGRANCE_CATEGORIES = new Set(["perfume", "cologne"])
const BODY_SPRAY_CATEGORIES = new Set(["body_wash", "lotion", "cream"])
const BEARD_CATEGORIES = new Set(["beard_oil", "beard_butter", "beard_balm"])

const RECOMMENDATION_TYPES: Array<{
  value: RecommendationType
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}> = [
  { value: "office", label: "Office", icon: Briefcase },
  { value: "casual", label: "Casual", icon: Coffee },
  { value: "date_night", label: "Date Night", icon: Heart },
  { value: "formal", label: "Formal", icon: Shirt },
  { value: "summer", label: "Summer", icon: Sun },
  { value: "winter", label: "Winter", icon: Snowflake },
  { value: "spring", label: "Spring", icon: Flower2 },
  { value: "fall", label: "Fall", icon: Leaf },
  { value: "high_compliment", label: "High Compliment Factor", icon: ThumbsUp },
  { value: "signature_scent", label: "Signature Scent", icon: Fingerprint },
]

function matchCategoryColor(category: string): string {
  switch (category) {
    case "Excellent Match":
      return "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30"
    case "Very Good":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
    case "Good":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
    case "Experimental":
      return "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30"
    default:
      return "bg-destructive/15 text-destructive border-destructive/30"
  }
}

function scoreColor(score: number): string {
  if (score >= 75) return "text-green-600 dark:text-green-400"
  if (score >= 50) return "text-amber-600 dark:text-amber-400"
  return "text-destructive"
}

function scoreRingColor(score: number): string {
  if (score >= 75) return "stroke-green-500"
  if (score >= 50) return "stroke-amber-500"
  return "stroke-destructive"
}

function ScoreDial({ score }: { score: number }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} className="stroke-muted" strokeWidth="8" fill="none" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={cn(scoreRingColor(score), "transition-all duration-700")}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-2xl font-serif", scoreColor(score))}>{score}</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">/ 100</span>
      </div>
    </div>
  )
}

function AnalysisRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
      <Icon size={16} className="text-primary mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
        <div className="text-sm text-foreground">{children}</div>
      </div>
    </div>
  )
}

export default function AILayeringStudio() {
  const { toast } = useToast()
  const { data: products } = useListProducts()

  const [primaryId, setPrimaryId] = useState<number | null>(null)
  const [bodySprayId, setBodySprayId] = useState<number | null>(null)
  const [beardId, setBeardId] = useState<number | null>(null)
  const [comboName, setComboName] = useState("")
  const [analysis, setAnalysis] = useState<LayeringAnalysis | null>(null)
  const [activeRecommendationType, setActiveRecommendationType] = useState<RecommendationType | null>(null)
  const [recommendations, setRecommendations] = useState<LayeringAnalysis[]>([])

  const analyzeMutation = useAnalyzeLayering()
  const createCombo = useCreateCombo()
  const recommendationsMutation = useGetLayeringRecommendations()

  const fragranceOptions = useMemo(
    () => (products ?? []).filter((p) => FRAGRANCE_CATEGORIES.has(p.category)),
    [products],
  )
  const bodySprayOptions = useMemo(
    () => (products ?? []).filter((p) => BODY_SPRAY_CATEGORIES.has(p.category)),
    [products],
  )
  const beardOptions = useMemo(
    () => (products ?? []).filter((p) => BEARD_CATEGORIES.has(p.category)),
    [products],
  )

  const getProduct = (id: number | null): Product | undefined =>
    id ? products?.find((p) => p.id === id) : undefined

  const runAnalysis = (
    primary: number | null,
    spray: number | null,
    beard: number | null,
  ) => {
    if (!primary) {
      setAnalysis(null)
      return
    }
    analyzeMutation.mutate(
      {
        data: {
          primaryProductId: primary,
          bodySprayProductId: spray,
          beardProductId: beard,
        },
      },
      {
        onSuccess: (data) => setAnalysis(data),
        onError: () => {
          toast({
            title: "Analysis failed",
            description: "Could not analyze this combination. Try again.",
            variant: "destructive",
          })
        },
      },
    )
  }

  const handleRecommendationType = (type: RecommendationType) => {
    setActiveRecommendationType(type)
    recommendationsMutation.mutate(
      { data: { type } },
      {
        onSuccess: (data) => setRecommendations(data.results),
        onError: () => {
          toast({
            title: "Couldn't load recommendations",
            description: "Please try again.",
            variant: "destructive",
          })
        },
      },
    )
  }

  const handleUseRecommendation = (rec: LayeringAnalysis) => {
    const [primary, ...rest] = rec.productIds
    const restProducts = rest.map((id) => getProduct(id)).filter(Boolean) as Product[]
    const spray = restProducts.find((p) => BODY_SPRAY_CATEGORIES.has(p.category))
    const beard = restProducts.find((p) => BEARD_CATEGORIES.has(p.category))

    setPrimaryId(primary ?? null)
    setBodySprayId(spray?.id ?? null)
    setBeardId(beard?.id ?? null)
    setAnalysis(rec)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handlePrimaryChange = (id: number | null) => {
    setPrimaryId(id)
    runAnalysis(id, bodySprayId, beardId)
  }
  const handleBodySprayChange = (id: number | null) => {
    setBodySprayId(id)
    runAnalysis(primaryId, id, beardId)
  }
  const handleBeardChange = (id: number | null) => {
    setBeardId(id)
    runAnalysis(primaryId, bodySprayId, id)
  }

  const handleSurpriseMe = () => {
    if (fragranceOptions.length === 0) {
      toast({
        title: "Nothing to layer",
        description: "Add a perfume or cologne to your collection first.",
        variant: "destructive",
      })
      return
    }

    const primary = fragranceOptions[Math.floor(Math.random() * fragranceOptions.length)]
    const spray =
      bodySprayOptions.length > 0 && Math.random() > 0.25
        ? bodySprayOptions[Math.floor(Math.random() * bodySprayOptions.length)]
        : null
    const beard =
      beardOptions.length > 0 && Math.random() > 0.4
        ? beardOptions[Math.floor(Math.random() * beardOptions.length)]
        : null

    setPrimaryId(primary!.id)
    setBodySprayId(spray?.id ?? null)
    setBeardId(beard?.id ?? null)
    runAnalysis(primary!.id, spray?.id ?? null, beard?.id ?? null)
  }

  const handleSave = () => {
    if (!analysis || !primaryId) return
    const primary = getProduct(primaryId)
    const name = comboName.trim() || `${primary?.name ?? "Layering"} Stack`
    const productIds = analysis.productIds

    const validSeasons = new Set(["spring", "summer", "fall", "winter", "any"])
    const seasonGuess = analysis.bestSeasons[0]?.toLowerCase() ?? ""
    const season = validSeasons.has(seasonGuess) ? seasonGuess : "any"

    const occasionGuess = analysis.bestOccasions[0]?.toLowerCase() ?? ""
    let occasion: string = "daily"
    if (occasionGuess.includes("date")) occasion = "date"
    else if (occasionGuess.includes("evening")) occasion = "evening"
    else if (occasionGuess.includes("special")) occasion = "special"
    else if (occasionGuess.includes("daily") || occasionGuess.includes("office") || occasionGuess.includes("casual")) occasion = "daily"

    createCombo.mutate(
      {
        data: {
          name,
          productIds,
          season: season as any,
          occasion: occasion as any,
          notes: analysis.reason,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Saved", description: `"${name}" was added to your combos.` })
          setComboName("")
        },
        onError: () => {
          toast({ title: "Could not save", description: "Please try again.", variant: "destructive" })
        },
      },
    )
  }

  const primaryProduct = getProduct(primaryId)
  const bodySprayProduct = getProduct(bodySprayId)
  const beardProduct = getProduct(beardId)

  return (
    <div
      className="space-y-8 animate-in fade-in duration-500 pb-12"
      style={{ "--card": "240 17% 89%", "--card-foreground": "270 60% 30%", "--border": "270 20% 65% / 0.4", "--primary": "263 85% 73%", "--primary-foreground": "0 0% 100%", "--ring": "263 85% 73%" } as React.CSSProperties}
    >
      <header className="space-y-2 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight flex items-center gap-3">
            <Wand2 className="text-primary" size={32} />
            AI Layering Studio
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed mt-2">
            Pick a fragrance, add optional layers, and see how well they work together — using scents already in your collection.
          </p>
        </div>
        <Button variant="outline" onClick={handleSurpriseMe} className="shrink-0">
          <Sparkles size={16} className="mr-2" />
          Surprise Me
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Selectors */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Build Your Layer</CardTitle>
            <CardDescription>Choose from products already in your collection.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <ProductCombobox
              label="Primary Fragrance (required)"
              placeholder="Search perfumes & colognes..."
              products={fragranceOptions}
              value={primaryId}
              onChange={handlePrimaryChange}
              emptyMessage="No perfumes or colognes in your collection."
            />
            <ProductCombobox
              label="Body Spray / Wash (optional)"
              placeholder="Search body sprays, washes & lotions..."
              products={bodySprayOptions}
              value={bodySprayId}
              onChange={handleBodySprayChange}
              clearable
              emptyMessage="No body sprays, washes, or lotions in your collection."
            />
            <ProductCombobox
              label="Beard Oil / Balm (optional)"
              placeholder="Search beard oils & balms..."
              products={beardOptions}
              value={beardId}
              onChange={handleBeardChange}
              clearable
              emptyMessage="No beard oils, butters, or balms in your collection."
            />

            {(primaryProduct || bodySprayProduct || beardProduct) && (
              <div className="pt-2 flex flex-wrap gap-2">
                {primaryProduct && (
                  <Badge variant="secondary">{primaryProduct.name}</Badge>
                )}
                {bodySprayProduct && <Badge variant="outline">{bodySprayProduct.name}</Badge>}
                {beardProduct && <Badge variant="outline">{beardProduct.name}</Badge>}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis */}
        <div className="space-y-4">
          {!primaryId ? (
            <Card className="h-full border-dashed bg-muted/30">
              <CardContent className="p-10 text-center text-muted-foreground flex flex-col items-center justify-center h-full min-h-[300px]">
                <Wand2 className="mb-4 opacity-40" size={40} />
                <p>Select a primary fragrance to see the layering analysis.</p>
              </CardContent>
            </Card>
          ) : analyzeMutation.isPending ? (
            <Card className="h-full">
              <CardContent className="p-10 text-center text-muted-foreground animate-pulse min-h-[300px] flex items-center justify-center">
                Analyzing combination...
              </CardContent>
            </Card>
          ) : analysis ? (
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
              <CardHeader className="border-b border-border/40 pb-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <CardTitle className="font-serif text-2xl">Layering Analysis</CardTitle>
                    <CardDescription className="mt-1">
                      {[primaryProduct?.name, bodySprayProduct?.name, beardProduct?.name]
                        .filter(Boolean)
                        .join(" + ")}
                    </CardDescription>
                    <Badge variant="outline" className={cn("mt-2", matchCategoryColor(analysis.matchCategory))}>
                      {analysis.matchCategory}
                    </Badge>
                  </div>
                  <ScoreDial score={analysis.compatibilityScore} />
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-1">
                <AnalysisRow icon={Sparkles} label="Why these work together">
                  <ul className="space-y-1.5 list-disc pl-4">
                    {analysis.reasons.map((r, i) => (
                      <li key={i} className="leading-relaxed text-foreground/90">{r}</li>
                    ))}
                  </ul>
                </AnalysisRow>

                <AnalysisRow icon={Check} label="Shared notes">
                  {analysis.sharedNotes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.sharedNotes.map((n) => (
                        <Badge key={n} variant="secondary" className="capitalize bg-primary/10 text-primary hover:bg-primary/20">
                          {n}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">None</span>
                  )}
                </AnalysisRow>

                <AnalysisRow icon={Sparkles} label="Complementary notes">
                  {analysis.complementaryNotes.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.complementaryNotes.map((n) => (
                        <Badge key={n} variant="outline" className="capitalize">
                          {n}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">None</span>
                  )}
                </AnalysisRow>

                <AnalysisRow icon={AlertTriangle} label="Possible conflicts">
                  <ul className="space-y-1 list-disc pl-4">
                    {analysis.conflicts.map((c, i) => (
                      <li key={i} className="text-muted-foreground">{c}</li>
                    ))}
                  </ul>
                </AnalysisRow>

                <div className="grid grid-cols-2 gap-x-4">
                  <AnalysisRow icon={CalendarDays} label="Best season(s)">
                    {analysis.bestSeasons.join(", ")}
                  </AnalysisRow>
                  <AnalysisRow icon={MapPin} label="Best occasion(s)">
                    {analysis.bestOccasions.join(", ")}
                  </AnalysisRow>
                  <AnalysisRow icon={Thermometer} label="Temperature range">
                    {analysis.temperatureRange}
                  </AnalysisRow>
                  <AnalysisRow icon={Clock} label="Estimated longevity">
                    {analysis.longevity}
                  </AnalysisRow>
                </div>
                <AnalysisRow icon={Radio} label="Estimated projection">
                  {analysis.projection}
                </AnalysisRow>

                <div className="pt-5 mt-2 border-t border-border space-y-3">
                  <Label htmlFor="combo-name">Name this combination</Label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      id="combo-name"
                      placeholder={`e.g. ${primaryProduct?.name ?? "My"} Stack`}
                      value={comboName}
                      onChange={(e) => setComboName(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleSave} disabled={createCombo.isPending} className="shrink-0">
                      <Save size={16} className="mr-2" />
                      {createCombo.isPending ? "Saving..." : "Save Combination"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full border-dashed bg-muted/30">
              <CardContent className="p-10 text-center text-muted-foreground min-h-[300px] flex items-center justify-center">
                <Gauge className="mr-2 opacity-40" size={24} />
                No analysis yet.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif flex items-center gap-2">
            <Gauge className="text-primary" size={20} />
            Recommendation Engine
          </CardTitle>
          <CardDescription>
            Every combination in your collection is scored against these use cases — press a button to see the top 5 highest-scoring matches, computed instantly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {RECOMMENDATION_TYPES.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                variant={activeRecommendationType === value ? "default" : "outline"}
                size="sm"
                onClick={() => handleRecommendationType(value)}
                disabled={recommendationsMutation.isPending && activeRecommendationType === value}
              >
                <Icon size={14} className="mr-2" />
                {label}
              </Button>
            ))}
          </div>

          {recommendationsMutation.isPending ? (
            <div className="text-center text-muted-foreground py-10 animate-pulse">
              Scoring your collection...
            </div>
          ) : activeRecommendationType && recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {recommendations.map((rec, idx) => {
                const names = rec.productIds
                  .map((id) => getProduct(id)?.name)
                  .filter(Boolean) as string[]
                return (
                  <Card
                    key={idx}
                    className="hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => handleUseRecommendation(rec)}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-serif text-lg leading-tight">{names.join(" + ")}</p>
                          <Badge
                            variant="outline"
                            className={cn("mt-1.5 text-[10px]", matchCategoryColor(rec.matchCategory))}
                          >
                            {rec.matchCategory}
                          </Badge>
                        </div>
                        <span className={cn("text-xl font-serif shrink-0", scoreColor(rec.compatibilityScore))}>
                          {rec.compatibilityScore}
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4">
                        {rec.reasons.slice(0, 2).map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                      <Button variant="ghost" size="sm" className="w-full justify-center text-xs h-7">
                        Load into studio
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : activeRecommendationType ? (
            <div className="text-center text-muted-foreground py-10">
              No strong matches found in your collection for this category yet.
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-10 border border-dashed rounded-lg">
              Pick a use case above to see your top 5 scored combinations.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
