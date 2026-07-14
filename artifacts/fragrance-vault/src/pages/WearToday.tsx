import React, { useMemo, useState } from "react"
import {
  useListProducts,
  useGetWearTodayRecommendation,
  useCreateWearLog,
  useUpdateWearLog,
  type WearTodayRecommendation,
  type WearTodayDestination,
  type WearTodayScentVibe,
  type WearTodayTimeOfDay,
  type Product,
} from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import {
  Sparkles,
  Wand2,
  Gauge,
  Thermometer,
  Clock,
  Radio,
  CalendarDays,
  MapPin,
  Check,
  Briefcase,
  Coffee,
  Heart,
  Shirt,
  Dumbbell,
  Plane,
  Home,
  PenLine,
  Sun,
  Users,
  Flame,
  Moon,
  Gem,
  Wind,
  Zap,
  Sunrise,
  Sunset,
  Star,
  BookHeart,
  Shuffle,
  RotateCcw,
  ChevronLeft,
} from "lucide-react"

type Step = 1 | 2 | 3 | "results"

const DESTINATIONS: Array<{ value: WearTodayDestination; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { value: "office", label: "Office", icon: Briefcase },
  { value: "casual", label: "Casual", icon: Coffee },
  { value: "date_night", label: "Date Night", icon: Heart },
  { value: "formal", label: "Formal Event", icon: Shirt },
  { value: "gym", label: "Gym", icon: Dumbbell },
  { value: "travel", label: "Travel", icon: Plane },
  { value: "staying_home", label: "Staying Home", icon: Home },
  { value: "custom", label: "Custom", icon: PenLine },
]

const SCENT_VIBES: Array<{ value: WearTodayScentVibe; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { value: "fresh_clean", label: "Fresh & Clean", icon: Wind },
  { value: "professional", label: "Professional", icon: Briefcase },
  { value: "confident", label: "Confident", icon: Zap },
  { value: "sexy", label: "Sexy", icon: Flame },
  { value: "warm_cozy", label: "Warm & Cozy", icon: Sun },
  { value: "luxurious", label: "Luxurious", icon: Gem },
  { value: "relaxed", label: "Relaxed", icon: Users },
  { value: "bold", label: "Bold", icon: Star },
]

const TIMES_OF_DAY: Array<{ value: WearTodayTimeOfDay; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = [
  { value: "morning", label: "Morning", icon: Sunrise },
  { value: "afternoon", label: "Afternoon", icon: Sun },
  { value: "evening", label: "Evening", icon: Sunset },
  { value: "night", label: "Night", icon: Moon },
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

function ScoreDial({ score, label }: { score: number; label: string }) {
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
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
        <span className={cn("text-xl font-serif", scoreColor(score))}>{score}</span>
        <span className="text-[9px] uppercase tracking-wider text-muted-foreground text-center leading-tight">{label}</span>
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

function OptionGrid({
  options,
  value,
  onChange,
  columns = 4,
}: {
  options: Array<{ value: string; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }>
  value: string | null
  onChange: (value: string) => void
  columns?: number
}) {
  return (
    <div className={cn("grid gap-3", columns === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-4")}>
      {options.map(({ value: optValue, label, icon: Icon }) => {
        const active = value === optValue
        return (
          <button
            key={optValue}
            type="button"
            onClick={() => onChange(optValue)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-lg border p-4 transition-all text-center",
              active
                ? "border-primary bg-primary/10 shadow-sm"
                : "border-border hover:border-primary/40 hover:bg-muted/50",
            )}
          >
            <Icon size={22} className={active ? "text-primary" : "text-muted-foreground"} />
            <span className={cn("text-sm font-medium", active ? "text-primary" : "text-foreground")}>{label}</span>
          </button>
        )
      })}
    </div>
  )
}

function RecommendationCard({
  rec,
  getProduct,
}: {
  rec: WearTodayRecommendation
  getProduct: (id: number) => Product | undefined
}) {
  const products = rec.productIds.map((id) => getProduct(id)).filter(Boolean) as Product[]
  const primary = products[0]
  const secondaries = products.slice(1)

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <CardDescription className="uppercase text-[10px] tracking-wider mb-1">
              For {rec.destinationLabel}
            </CardDescription>
            <CardTitle className="font-serif text-2xl truncate">{primary?.name ?? "Unknown"}</CardTitle>
            <p className="text-sm text-muted-foreground truncate">{primary?.brand}</p>
            <Badge variant="outline" className={cn("mt-2", matchCategoryColor(rec.matchCategory))}>
              {rec.matchCategory}
            </Badge>
          </div>
          <div className="flex gap-3 shrink-0">
            <ScoreDial score={rec.compatibilityScore} label="Compatibility" />
            <ScoreDial score={rec.confidenceScore} label="Confidence" />
          </div>
        </div>
        {secondaries.length > 0 && (
          <div className="pt-3 flex flex-wrap gap-2">
            {secondaries.map((p) => (
              <Badge key={p.id} variant="secondary">
                {p.name}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-4 space-y-1">
        <AnalysisRow icon={Sparkles} label="Why this combination">
          <ul className="space-y-1.5 list-disc pl-4">
            {rec.contextReasons.map((r, i) => (
              <li key={`ctx-${i}`} className="leading-relaxed text-foreground/90">{r}</li>
            ))}
            {rec.reasons.slice(0, 2).map((r, i) => (
              <li key={`base-${i}`} className="leading-relaxed text-foreground/90">{r}</li>
            ))}
          </ul>
        </AnalysisRow>
        <div className="grid grid-cols-2 gap-x-4">
          <AnalysisRow icon={Clock} label="Estimated longevity">
            {rec.longevity}
          </AnalysisRow>
          <AnalysisRow icon={CalendarDays} label="Best occasion(s)">
            {rec.bestOccasions.join(", ")}
          </AnalysisRow>
        </div>
        <AnalysisRow icon={Radio} label="Estimated projection">
          {rec.projection}
        </AnalysisRow>
      </CardContent>
    </Card>
  )
}

export default function WearToday() {
  const { toast } = useToast()
  const { data: products } = useListProducts()

  const [step, setStep] = useState<Step>(1)
  const [destination, setDestination] = useState<WearTodayDestination | null>(null)
  const [customDestination, setCustomDestination] = useState("")
  const [scentVibe, setScentVibe] = useState<WearTodayScentVibe | null>(null)
  const [temperature, setTemperature] = useState("70")
  const [timeOfDay, setTimeOfDay] = useState<WearTodayTimeOfDay | null>(null)

  const [current, setCurrent] = useState<WearTodayRecommendation | null>(null)
  const [alternatives, setAlternatives] = useState<WearTodayRecommendation[]>([])
  const [shownPrimaryIds, setShownPrimaryIds] = useState<number[]>([])
  const [savedLogId, setSavedLogId] = useState<number | null>(null)
  const [savedFlags, setSavedFlags] = useState<{ favorite: boolean; journal: boolean }>({ favorite: false, journal: false })

  const recommendMutation = useGetWearTodayRecommendation()
  const createWearLog = useCreateWearLog()
  const updateWearLog = useUpdateWearLog()

  const getProduct = (id: number): Product | undefined => products?.find((p) => p.id === id)

  const resetResultTracking = () => {
    setSavedLogId(null)
    setSavedFlags({ favorite: false, journal: false })
  }

  const requestRecommendation = (
    ctx: {
      destination: WearTodayDestination
      customDestination: string
      scentVibe: WearTodayScentVibe
      temperatureF: number
      timeOfDay: WearTodayTimeOfDay
    },
    excludeProductIds: number[] = [],
  ) => {
    recommendMutation.mutate(
      {
        data: {
          destination: ctx.destination,
          customDestination: ctx.destination === "custom" ? ctx.customDestination || "Custom plans" : null,
          scentVibe: ctx.scentVibe,
          temperatureF: ctx.temperatureF,
          timeOfDay: ctx.timeOfDay,
          excludeProductIds,
        },
      },
      {
        onSuccess: (data) => {
          setCurrent(data.recommendation)
          setAlternatives(data.alternatives)
          setShownPrimaryIds([...excludeProductIds, data.recommendation.productIds[0]!])
          resetResultTracking()
          setStep("results")
        },
        onError: () => {
          toast({
            title: "Couldn't build a recommendation",
            description: "Add a perfume or cologne to your collection first, then try again.",
            variant: "destructive",
          })
        },
      },
    )
  }

  const handleGetRecommendation = () => {
    if (!destination || !scentVibe || !timeOfDay) return
    const temperatureF = Number(temperature)
    if (!Number.isFinite(temperatureF)) {
      toast({ title: "Enter a valid temperature", variant: "destructive" })
      return
    }
    requestRecommendation({ destination, customDestination, scentVibe, temperatureF, timeOfDay })
  }

  const handleSurpriseMe = () => {
    const randomDestination = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)]!.value
    const randomVibe = SCENT_VIBES[Math.floor(Math.random() * SCENT_VIBES.length)]!.value
    const randomTime = TIMES_OF_DAY[Math.floor(Math.random() * TIMES_OF_DAY.length)]!.value
    const randomTemp = Math.floor(Math.random() * 80) + 20

    setDestination(randomDestination)
    setScentVibe(randomVibe)
    setTimeOfDay(randomTime)
    setTemperature(String(randomTemp))

    requestRecommendation({
      destination: randomDestination,
      customDestination: "Custom plans",
      scentVibe: randomVibe,
      temperatureF: randomTemp,
      timeOfDay: randomTime,
    })
  }

  const handleTryAnother = () => {
    if (!destination || !scentVibe || !timeOfDay) return
    const temperatureF = Number(temperature)

    if (alternatives.length > 0) {
      const [next, ...rest] = alternatives
      setCurrent(next!)
      setAlternatives(rest)
      setShownPrimaryIds((prev) => [...prev, next!.productIds[0]!])
      resetResultTracking()
      return
    }

    requestRecommendation({ destination, customDestination, scentVibe, temperatureF, timeOfDay }, shownPrimaryIds)
  }

  const handleStartOver = () => {
    setStep(1)
    setDestination(null)
    setCustomDestination("")
    setScentVibe(null)
    setTimeOfDay(null)
    setCurrent(null)
    setAlternatives([])
    setShownPrimaryIds([])
    resetResultTracking()
  }

  const buildLogInput = () => {
    if (!current || !destination || !scentVibe || !timeOfDay) return null
    const [primaryId, ...rest] = current.productIds
    const restProducts = rest.map((id) => getProduct(id)).filter(Boolean) as Product[]
    const spray = restProducts.find((p) => ["body_wash", "lotion", "cream"].includes(p.category))
    const beard = restProducts.find((p) => ["beard_oil", "beard_butter", "beard_balm"].includes(p.category))

    return {
      primaryProductId: primaryId!,
      bodySprayProductId: spray?.id ?? null,
      beardProductId: beard?.id ?? null,
      destination,
      customDestination: destination === "custom" ? customDestination || "Custom plans" : null,
      scentVibe,
      temperatureF: Number(temperature),
      timeOfDay,
      compatibilityScore: current.compatibilityScore,
      confidenceScore: current.confidenceScore,
      longevity: current.longevity,
      projection: current.projection,
      reason: current.reason,
    }
  }

  const handleSave = (kind: "favorite" | "journal") => {
    const input = buildLogInput()
    if (!input) return

    if (savedLogId) {
      updateWearLog.mutate(
        {
          id: savedLogId,
          data: kind === "favorite" ? { isFavorite: true } : { inJournal: true },
        },
        {
          onSuccess: () => {
            setSavedFlags((prev) => ({ ...prev, [kind === "favorite" ? "favorite" : "journal"]: true }))
            toast({
              title: kind === "favorite" ? "Added to favorites" : "Logged to journal",
            })
          },
          onError: () => toast({ title: "Could not save", variant: "destructive" }),
        },
      )
      return
    }

    createWearLog.mutate(
      { data: { ...input, isFavorite: kind === "favorite", inJournal: kind === "journal" } },
      {
        onSuccess: (data) => {
          setSavedLogId(data.id)
          setSavedFlags({ favorite: kind === "favorite", journal: kind === "journal" })
          toast({
            title: kind === "favorite" ? "Added to favorites" : "Logged to journal",
            description: "This recommendation was saved.",
          })
        },
        onError: () => toast({ title: "Could not save", variant: "destructive" }),
      },
    )
  }

  const stepIndex = step === "results" ? 4 : step
  const isLoading = recommendMutation.isPending

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="space-y-2 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight flex items-center gap-3">
            <Sparkles className="text-primary" size={32} />
            Wear Today
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed mt-2">
            Answer a few quick questions and get a scored recommendation built entirely from your own collection.
          </p>
        </div>
        {step !== "results" && (
          <Button variant="outline" onClick={handleSurpriseMe} className="shrink-0" disabled={isLoading}>
            <Shuffle size={16} className="mr-2" />
            Surprise Me
          </Button>
        )}
      </header>

      {step !== "results" && (
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                n <= stepIndex ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Where are you going?</CardTitle>
            <CardDescription>Step 1 of 3</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <OptionGrid options={DESTINATIONS} value={destination} onChange={(v) => setDestination(v as WearTodayDestination)} />
            {destination === "custom" && (
              <div className="space-y-2">
                <Label htmlFor="custom-destination">Describe your plans</Label>
                <Input
                  id="custom-destination"
                  placeholder="e.g. Wedding reception, job interview..."
                  value={customDestination}
                  onChange={(e) => setCustomDestination(e.target.value)}
                />
              </div>
            )}
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)} disabled={!destination}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">How do you want to smell?</CardTitle>
            <CardDescription>Step 2 of 3</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <OptionGrid options={SCENT_VIBES} value={scentVibe} onChange={(v) => setScentVibe(v as WearTodayScentVibe)} />
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ChevronLeft size={16} className="mr-1" />
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!scentVibe}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">A couple more details</CardTitle>
            <CardDescription>Step 3 of 3</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2 max-w-xs">
              <Label htmlFor="temperature" className="flex items-center gap-2">
                <Thermometer size={14} />
                Temperature (°F)
              </Label>
              <Input
                id="temperature"
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
            <div className="space-y-3">
              <Label className="flex items-center gap-2">
                <Clock size={14} />
                Time of day
              </Label>
              <OptionGrid options={TIMES_OF_DAY} value={timeOfDay} onChange={(v) => setTimeOfDay(v as WearTodayTimeOfDay)} />
            </div>
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(2)}>
                <ChevronLeft size={16} className="mr-1" />
                Back
              </Button>
              <Button onClick={handleGetRecommendation} disabled={!timeOfDay || isLoading}>
                <Wand2 size={16} className="mr-2" />
                {isLoading ? "Finding your scent..." : "Get My Recommendation"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "results" && (
        <div className="space-y-6">
          {isLoading ? (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground animate-pulse min-h-[200px] flex items-center justify-center">
                Scoring your collection...
              </CardContent>
            </Card>
          ) : current ? (
            <>
              <RecommendationCard rec={current} getProduct={getProduct} />

              <div className="flex flex-wrap gap-3">
                <Button
                  variant={savedFlags.favorite ? "default" : "outline"}
                  onClick={() => handleSave("favorite")}
                  disabled={createWearLog.isPending || updateWearLog.isPending}
                >
                  <Heart size={16} className="mr-2" />
                  {savedFlags.favorite ? "Saved as Favorite" : "Save as Favorite"}
                </Button>
                <Button
                  variant={savedFlags.journal ? "default" : "outline"}
                  onClick={() => handleSave("journal")}
                  disabled={createWearLog.isPending || updateWearLog.isPending}
                >
                  <BookHeart size={16} className="mr-2" />
                  {savedFlags.journal ? "Saved to Journal" : "Save to Journal"}
                </Button>
                <Button variant="outline" onClick={handleTryAnother} disabled={isLoading}>
                  <Gauge size={16} className="mr-2" />
                  Try Another Recommendation
                </Button>
                <Button variant="outline" onClick={handleSurpriseMe} disabled={isLoading}>
                  <Shuffle size={16} className="mr-2" />
                  Surprise Me
                </Button>
                <Button variant="ghost" onClick={handleStartOver} className="ml-auto">
                  <RotateCcw size={16} className="mr-2" />
                  Start Over
                </Button>
              </div>

              {alternatives.length > 0 && (
                <div className="space-y-4 pt-4">
                  <h2 className="text-xl font-serif flex items-center gap-2">
                    <Check size={18} className="text-primary" />
                    Alternative recommendations
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {alternatives.map((rec, idx) => {
                      const names = rec.productIds.map((id) => getProduct(id)?.name).filter(Boolean) as string[]
                      return (
                        <Card key={idx}>
                          <CardContent className="p-4 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-serif text-lg leading-tight">{names.join(" + ")}</p>
                                <Badge variant="outline" className={cn("mt-1.5 text-[10px]", matchCategoryColor(rec.matchCategory))}>
                                  {rec.matchCategory}
                                </Badge>
                              </div>
                              <div className="flex flex-col items-end shrink-0 text-right">
                                <span className={cn("text-lg font-serif", scoreColor(rec.compatibilityScore))}>
                                  {rec.compatibilityScore}
                                </span>
                                <span className="text-[10px] text-muted-foreground">compat.</span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{rec.contextReasons[0] ?? rec.reason}</p>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <Card className="border-dashed bg-muted/30">
              <CardContent className="p-10 text-center text-muted-foreground">
                <MapPin className="mx-auto mb-4 opacity-40" size={32} />
                Nothing to recommend yet. Add a perfume or cologne to your collection first.
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
