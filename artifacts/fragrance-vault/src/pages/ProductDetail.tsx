import React, { useState, useEffect } from "react"
import { useRoute, useLocation } from "wouter"
import { 
  useGetProduct, 
  useUpdateProduct, 
  useDeleteProduct, 
  ProductCategory, 
  ProductUpdateIntensity 
} from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Edit2, Save, Trash2, Droplets, Droplet, X } from "lucide-react"
import { Link } from "wouter"
import { formatCategory, formatVolume, formatIntensity } from "@/lib/utils"

export default function ProductDetail() {
  const [, params] = useRoute("/collection/:id")
  const id = params?.id ? parseInt(params.id, 10) : 0
  const [, setLocation] = useLocation()
  const { toast } = useToast()

  const { data: product, isLoading, isError } = useGetProduct(id, { 
    query: { enabled: !!id } 
  })
  
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<any>({})
  
  useEffect(() => {
    if (product && !isEditing) {
      setFormData({
        name: product.name,
        brand: product.brand,
        category: product.category,
        intensity: product.intensity || "moderate",
        volumeMl: product.volumeMl?.toString() || "",
        amountRemainingPercent: product.amountRemainingPercent.toString(),
        personalNotes: product.personalNotes || "",
        notes: [...product.notes]
      })
    }
  }, [product, isEditing])

  if (isLoading) return <div className="p-8 animate-pulse text-xl font-serif text-muted-foreground">Opening collection...</div>
  if (isError || !product) return <div className="p-8 text-destructive">Failed to load product.</div>

  const handleSave = () => {
    updateProduct.mutate({
      id,
      data: {
        ...formData,
        volumeMl: formData.volumeMl ? Number(formData.volumeMl) : null,
        amountRemainingPercent: Number(formData.amountRemainingPercent),
      }
    }, {
      onSuccess: () => {
        setIsEditing(false)
        toast({ title: "Updated successfully", description: "Your changes have been saved." })
      }
    })
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to remove this from your collection?")) {
      deleteProduct.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Removed", description: "Product removed from collection." })
          setLocation("/collection")
        }
      })
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/collection">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft size={18} />
            </Button>
          </Link>
          {!isEditing && (
            <Badge variant="outline" className="uppercase tracking-wider">
              {formatCategory(product.category)}
            </Badge>
          )}
        </div>
        {!isEditing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Edit2 size={16} className="mr-2" /> Edit
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 size={16} />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={updateProduct.isPending}>
              {updateProduct.isPending ? "Saving..." : <><Save size={16} className="mr-2" /> Save</>}
            </Button>
          </div>
        )}
      </div>

      {!isEditing ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div className="space-y-2">
              <h2 className="text-lg font-medium text-muted-foreground uppercase tracking-widest">{product.brand}</h2>
              <h1 className="text-5xl md:text-6xl font-serif text-foreground leading-none">{product.name}</h1>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              {product.volumeMl && (
                <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-md">
                  <Droplets size={16} className="text-muted-foreground" />
                  <span>{product.volumeMl} ml</span>
                </div>
              )}
              {product.intensity && (
                <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-md">
                  <span className="font-medium text-muted-foreground">Intensity:</span>
                  <span>{formatIntensity(product.intensity)}</span>
                </div>
              )}
            </div>

            {product.notes.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-serif border-b border-border/50 pb-2">Olfactory Profile</h3>
                <div className="flex flex-wrap gap-2">
                  {product.notes.map((note, i) => (
                    <span key={i} className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm shadow-sm">
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-xl font-serif border-b border-border/50 pb-2">Journal & Impressions</h3>
              {product.personalNotes ? (
                <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground font-serif italic bg-muted/20 p-6 rounded-lg border border-border/50">
                  "{product.personalNotes}"
                </p>
              ) : (
                <p className="text-muted-foreground italic">No personal notes added yet.</p>
              )}
            </div>
          </div>

          <div className="md:col-span-1 space-y-6">
            <Card className="bg-card">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                  <Droplet size={28} className={product.amountRemainingPercent > 20 ? "text-primary" : "text-destructive"} />
                </div>
                <div>
                  <div className="text-3xl font-serif mb-1">{product.amountRemainingPercent}%</div>
                  <div className="text-sm text-muted-foreground">Remaining</div>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${product.amountRemainingPercent > 20 ? "bg-primary" : "bg-destructive"}`}
                    style={{ width: `${product.amountRemainingPercent}%` }}
                  />
                </div>
              </CardContent>
            </Card>
            
            <div className="text-xs text-center text-muted-foreground">
              Added to collection on {new Date(product.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Brand</label>
                <Input value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="font-serif text-lg" />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Volume (ml)</label>
                <Input type="number" value={formData.volumeMl} onChange={e => setFormData({...formData, volumeMl: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Remaining (%)</label>
                <Input type="number" min="0" max="100" value={formData.amountRemainingPercent} onChange={e => setFormData({...formData, amountRemainingPercent: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Intensity</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  value={formData.intensity}
                  onChange={e => setFormData({...formData, intensity: e.target.value})}
                >
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="strong">Strong</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Personal Notes</label>
              <Textarea 
                value={formData.personalNotes} 
                onChange={e => setFormData({...formData, personalNotes: e.target.value})} 
                className="min-h-[120px]"
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
