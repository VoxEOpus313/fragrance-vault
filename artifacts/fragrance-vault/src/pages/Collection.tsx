import React, { useState } from "react"
import { useListProducts, ProductCategory } from "@workspace/api-client-react"
import { Link } from "wouter"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, FilterX } from "lucide-react"
import { formatCategory, formatVolume } from "@/lib/utils"

export default function Collection() {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<ProductCategory | "">("")

  // Use a debounced search term for API if preferred, but for now we'll pass it directly
  const { data: products, isLoading } = useListProducts({ 
    search: search || undefined, 
    category: category || undefined 
  })

  const categories = Object.values(ProductCategory)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-serif text-foreground tracking-tight">The Collection</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Browse your entire apothecary inventory.
          </p>
        </div>
        <Link href="/add">
          <Button className="shrink-0 flex items-center gap-2">
            <Plus size={16} /> Add Product
          </Button>
        </Link>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <div className="relative w-full md:w-96 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input 
            placeholder="Search by name, brand, or notes..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 w-full"
          />
        </div>
        
        <div className="w-full flex-1 flex flex-wrap gap-2 items-center md:justify-end">
          <div className="flex flex-wrap gap-2">
            <Badge 
              variant={category === "" ? "default" : "outline"}
              className="cursor-pointer text-sm py-1 px-3"
              onClick={() => setCategory("")}
            >
              All
            </Badge>
            {categories.map(cat => (
              <Badge 
                key={cat}
                variant={category === cat ? "default" : "outline"}
                className="cursor-pointer text-sm py-1 px-3 capitalize"
                onClick={() => setCategory(cat)}
              >
                {formatCategory(cat)}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-48 bg-muted rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : products?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed rounded-lg bg-muted/20">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <FilterX className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-serif mb-2">No products found</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            {search || category ? "Try adjusting your filters or search terms." : "Your collection is empty. Start adding your favorite scents."}
          </p>
          {(search || category) ? (
            <Button variant="outline" onClick={() => { setSearch(""); setCategory("") }}>Clear Filters</Button>
          ) : (
            <Link href="/add"><Button>Add Your First Product</Button></Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products?.map((product, i) => (
            <Link key={product.id} href={`/collection/${product.id}`}>
              <Card 
                className="group cursor-pointer h-full hover:border-primary/40 hover:shadow-md transition-all duration-300 relative overflow-hidden"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <Badge variant="secondary" className="uppercase tracking-wider text-[10px]">
                      {formatCategory(product.category)}
                    </Badge>
                    {product.amountRemainingPercent <= 20 && (
                      <span className="text-xs font-medium text-destructive bg-destructive/10 px-2 py-1 rounded-full">Low Stock</span>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-2xl font-serif leading-tight mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
                    <p className="text-sm text-muted-foreground font-medium mb-4">{product.brand}</p>
                    
                    {product.notes && product.notes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-auto">
                        {product.notes.slice(0, 3).map((note, idx) => (
                          <span key={idx} className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {note}
                          </span>
                        ))}
                        {product.notes.length > 3 && (
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">+{product.notes.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
                    <span>{formatVolume(product.volumeMl)}</span>
                    <span>{product.amountRemainingPercent}% left</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
