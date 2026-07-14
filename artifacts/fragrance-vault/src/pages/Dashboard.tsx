import React from "react"
import { 
  useGetDashboardSummary, 
  getGetDashboardSummaryQueryKey 
} from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Droplet, AlertCircle, Clock, Sparkles } from "lucide-react"
import { Link } from "wouter"
import { formatCategory } from "@/lib/utils"

export default function Dashboard() {
  const { data: summary, isLoading, isError } = useGetDashboardSummary()

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-10 w-1/3 bg-muted rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted rounded-lg"></div>)}
        </div>
      </div>
    )
  }

  if (isError || !summary) {
    return <div className="text-destructive font-medium p-8 bg-destructive/10 rounded-lg border border-destructive/20">Failed to load dashboard. The API server might be down.</div>
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight">Your Collection</h1>
        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
          An overview of your collection. Discover new combinations and keep track of your signature scents.
        </p>
      </header>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-card shadow-sm border-border hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground font-sans">Total Products</CardTitle>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Droplet className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">{summary.totalProducts}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card shadow-sm border-border hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground font-sans">Low Stock</CardTitle>
            <div className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">{summary.lowStockCount}</div>
          </CardContent>
        </Card>

        <Card className="bg-card shadow-sm border-border hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground font-sans">Saved Combos</CardTitle>
            <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">{summary.savedComboCount}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card shadow-sm border-border hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground font-sans">Recent Additions</CardTitle>
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">{summary.recentlyAdded.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Categories Breakdown */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-2xl font-serif flex items-center gap-2">
            Categories
          </h2>
          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {summary.categoryCounts.length === 0 ? (
                  <li className="p-6 text-center text-muted-foreground">No products yet.</li>
                ) : (
                  summary.categoryCounts.map((cat) => (
                    <li key={cat.category} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                      <span className="font-medium">{formatCategory(cat.category)}</span>
                      <Badge variant="secondary">{cat.count}</Badge>
                    </li>
                  ))
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Recent */}
        <div className="lg:col-span-2 space-y-8">

          <div className="space-y-4">
            <h2 className="text-2xl font-serif flex items-center gap-2">
              <Clock className="text-muted-foreground w-5 h-5" /> Recently Added
            </h2>
            {summary.recentlyAdded.length === 0 ? (
               <Card className="bg-muted/30 border-dashed">
                <CardContent className="p-8 text-center text-muted-foreground">
                  No recent additions. <Link href="/add" className="text-primary hover:underline">Add a product</Link> to get started.
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {summary.recentlyAdded.slice(0,4).map(product => (
                  <Link key={product.id} href={`/collection/${product.id}`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer flex h-full">
                      <div className="w-2 bg-primary/20 rounded-l-lg" />
                      <CardContent className="p-4 flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{formatCategory(product.category)}</Badge>
                        </div>
                        <h4 className="font-serif text-lg truncate mt-2">{product.name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{product.brand}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
