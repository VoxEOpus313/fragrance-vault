import React, { useState } from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { cn, formatCategory } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { Product } from "@workspace/api-client-react"

interface ProductComboboxProps {
  label: string
  placeholder?: string
  products: Product[]
  value: number | null
  onChange: (id: number | null) => void
  clearable?: boolean
  disabled?: boolean
  emptyMessage?: string
}

export function ProductCombobox({
  label,
  placeholder = "Search products...",
  products,
  value,
  onChange,
  clearable = false,
  disabled = false,
  emptyMessage = "No matching products in your collection.",
}: ProductComboboxProps) {
  const [open, setOpen] = useState(false)
  const selected = products.find((p) => p.id === value) ?? null

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || products.length === 0}
            className="w-full justify-between font-normal h-auto min-h-10 py-2"
          >
            {selected ? (
              <span className="flex flex-col items-start text-left truncate">
                <span className="truncate">{selected.name}</span>
                <span className="text-xs text-muted-foreground truncate">{selected.brand}</span>
              </span>
            ) : (
              <span className="text-muted-foreground">
                {products.length === 0 ? "None in your collection" : placeholder}
              </span>
            )}
            <div className="flex items-center gap-1 shrink-0 ml-2">
              {clearable && selected && (
                <X
                  size={14}
                  className="text-muted-foreground hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange(null)
                  }}
                />
              )}
              <ChevronsUpDown size={14} className="text-muted-foreground shrink-0" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder={placeholder} />
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {products.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.name} ${p.brand}`}
                    onSelect={() => {
                      onChange(p.id === value ? (clearable ? null : p.id) : p.id)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn("shrink-0", p.id === value ? "opacity-100" : "opacity-0")}
                    />
                    <span className="flex-1 min-w-0 truncate">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground ml-1.5">{p.brand}</span>
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                      {formatCategory(p.category)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
