import React, { useState } from "react"
import { 
  useListProducts, 
  useListCombos, 
  useCreateCombo,
  useDeleteCombo,
  useGetComboSuggestions,
  ComboInputOccasion,
  ComboInputSeason
} from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Layers, Sparkles, Plus, Trash2, Check } from "lucide-react"

export default function Layering() {
  const { toast } = useToast()
  
  const { data: products } = useListProducts()
  const { data: combos, refetch: refetchCombos } = useListCombos()
  const { data: suggestions, isLoading: suggestionsLoading } = useGetComboSuggestions()
  
  const createCombo = useCreateCombo()
  const deleteCombo = useDeleteCombo()

  const [activeTab, setActiveTab] = useState<'saved' | 'suggestions' | 'create'>('saved')
  
  const [newComboName, setNewComboName] = useState("")
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([])

  const toggleProductSelect = (id: number) => {
    if (selectedProductIds.includes(id)) {
      setSelectedProductIds(selectedProductIds.filter(pid => pid !== id))
    } else {
      if (selectedProductIds.length >= 4) {
        toast({ title: "Limit reached", description: "Keep layering simple. Max 4 products." })
        return
      }
      setSelectedProductIds([...selectedProductIds, id])
    }
  }

  const handleCreateCombo = () => {
    if (!newComboName.trim() || selectedProductIds.length < 2) {
      toast({ title: "Invalid combo", description: "Need a name and at least 2 products.", variant: "destructive" })
      return
    }
    
    createCombo.mutate({
      data: {
        name: newComboName,
        productIds: selectedProductIds,
        occasion: "daily"
      }
    }, {
      onSuccess: () => {
        toast({ title: "Combo saved", description: "Added to your layering rituals." })
        setNewComboName("")
        setSelectedProductIds([])
        setActiveTab('saved')
        refetchCombos()
      }
    })
  }

  const handleDeleteCombo = (id: number) => {
    if(confirm("Remove this layering combination?")) {
      deleteCombo.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "Combo removed." })
          refetchCombos()
        }
      })
    }
  }

  // Helper to resolve product references for UI
  const getProductInfo = (id: number) => {
    return products?.find(p => p.id === id)
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight">The Art of Layering</h1>
        <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
          Combine different products to create a signature scent profile that lasts all day.
        </p>
      </header>

      <div className="flex bg-muted/50 p-1 rounded-lg w-full max-w-md">
        <button 
          onClick={() => setActiveTab('saved')} 
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'saved' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Rituals
        </button>
        <button 
          onClick={() => setActiveTab('suggestions')} 
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'suggestions' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          AI Suggestions
        </button>
        <button 
          onClick={() => setActiveTab('create')} 
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'create' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Create New
        </button>
      </div>

      {activeTab === 'saved' && (
        <div className="space-y-6">
          {!combos || combos.length === 0 ? (
            <div className="text-center py-20 bg-card border border-border border-dashed rounded-lg">
              <Layers className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-serif mb-2">No rituals saved yet</h3>
              <p className="text-muted-foreground mb-6">Create combinations of your favorite products.</p>
              <Button onClick={() => setActiveTab('create')}>Create a Combo</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {combos.map(combo => (
                <Card key={combo.id} className="relative overflow-hidden group border-border hover:border-primary/30 transition-colors">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
                  <CardHeader className="pb-4 border-b border-border/40">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="font-serif text-2xl">{combo.name}</CardTitle>
                        {combo.occasion && <CardDescription className="capitalize mt-1">{combo.occasion} Wear</CardDescription>}
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCombo(combo.id)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="space-y-3">
                      {combo.productIds.map(pid => {
                        const p = getProductInfo(pid)
                        return p ? (
                          <div key={pid} className="flex items-center gap-3 bg-muted/30 p-2 rounded">
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <div className="flex-1 truncate">
                              <span className="font-medium text-sm">{p.name}</span>
                              <span className="text-xs text-muted-foreground ml-2">{p.brand}</span>
                            </div>
                            <Badge variant="outline" className="text-[10px]">{p.category.split('_')[0]}</Badge>
                          </div>
                        ) : null
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'suggestions' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-8 bg-primary/5 p-4 rounded-lg border border-primary/10">
            <Sparkles className="text-primary" />
            <p className="text-sm font-medium text-primary">Based on overlapping notes and complementary categories in your collection.</p>
          </div>

          {suggestionsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1,2].map(i => <div key={i} className="h-48 bg-muted rounded-lg animate-pulse" />)}
            </div>
          ) : !suggestions || suggestions.length === 0 ? (
             <div className="text-center py-20 bg-card border border-border border-dashed rounded-lg">
              <p className="text-muted-foreground">Add more products with defined scent notes to get AI suggestions.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {suggestions.map((sug, i) => (
                <Card key={i} className="bg-card">
                  <CardContent className="p-6">
                    <div className="flex flex-col h-full space-y-6">
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2 mb-4">
                          {sug.sharedNotes.map((note, idx) => (
                            <Badge key={idx} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{note}</Badge>
                          ))}
                        </div>
                        <p className="text-sm text-foreground italic font-serif leading-relaxed">"{sug.reason}"</p>
                      </div>

                      <div className="mt-auto space-y-2 border-t border-border/50 pt-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">Products to layer</p>
                        {sug.products.map(p => (
                          <div key={p.id} className="flex justify-between items-center bg-background border border-border p-3 rounded text-sm">
                            <span className="font-medium">{p.name} <span className="text-muted-foreground font-normal ml-1">by {p.brand}</span></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Select Components</CardTitle>
                <CardDescription>Choose 2-4 products from your inventory.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:gap-px bg-border">
                  {products?.map(p => (
                    <div 
                      key={p.id}
                      onClick={() => toggleProductSelect(p.id)}
                      className={`p-4 bg-card cursor-pointer transition-colors flex items-start gap-4 ${selectedProductIds.includes(p.id) ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                    >
                      <div className={`w-5 h-5 rounded-full mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${selectedProductIds.includes(p.id) ? 'bg-primary border-primary text-primary-foreground' : 'border-input bg-background'}`}>
                        {selectedProductIds.includes(p.id) && <Check size={12} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{p.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{p.brand}</div>
                        <div className="text-[10px] uppercase mt-2 text-muted-foreground tracking-wider">{p.category.replace('_', ' ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="font-serif">Save Ritual</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Name your combination</Label>
                  <Input 
                    placeholder="e.g. Winter Evening, Fresh Start" 
                    value={newComboName}
                    onChange={(e) => setNewComboName(e.target.value)}
                  />
                </div>
                
                <div className="space-y-3 pt-4 border-t border-border">
                  <h4 className="text-sm font-medium">Selected ({selectedProductIds.length})</h4>
                  {selectedProductIds.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">No products selected yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedProductIds.map(id => {
                        const p = getProductInfo(id)
                        return p ? <div key={id} className="text-sm bg-muted px-3 py-2 rounded truncate">{p.name}</div> : null
                      })}
                    </div>
                  )}
                </div>

                <Button 
                  className="w-full" 
                  disabled={selectedProductIds.length < 2 || !newComboName.trim() || createCombo.isPending}
                  onClick={handleCreateCombo}
                >
                  {createCombo.isPending ? "Saving..." : "Save Combination"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

    </div>
  )
}
