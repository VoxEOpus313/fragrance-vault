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

  // Soft purple matching the rest of the app, expressed as HSL channel values
  // so Tailwind's CSS-variable-based utilities pick it up correctly.
  const purpleVars = {
    "--primary":            "263 85% 73%",   // #a78bfa
    "--primary-foreground": "0 0% 0%",
    "--ring":               "263 85% 73%",
    "--accent":             "263 60% 92%",
    "--accent-foreground":  "0 0% 0%",
  } as React.CSSProperties

  return (
    <div className="space-y-2" style={purpleVars}>
      <label className="text-sm font-medium" style={{ color: "#000" }}>{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || products.length === 0}
            className="w-full justify-between font-normal h-auto min-h-10 py-2"
            style={{ color: "#000" }}
          >
            {selected ? (
              <span className="flex flex-col items-start text-left truncate">
                <span className="truncate" style={{ color: "#000" }}>{selected.name}</span>
                <span className="text-xs truncate" style={{ color: "rgba(0,0,0,0.55)" }}>{selected.brand}</span>
              </span>
            ) : (
              <span style={{ color: "rgba(0,0,0,0.45)" }}>
                {products.length === 0 ? "None in your collection" : placeholder}
              </span>
            )}
            <div className="flex items-center gap-1 shrink-0 ml-2">
              {clearable && selected && (
                <X
                  size={14}
                  style={{ color: "rgba(0,0,0,0.45)" }}
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange(null)
                  }}
                />
              )}
              <ChevronsUpDown size={14} className="shrink-0" style={{ color: "rgba(0,0,0,0.45)" }} />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[--radix-popover-trigger-width] p-0"
          align="start"
          style={purpleVars}
        >
          <Command>
            <CommandInput placeholder={placeholder} style={{ color: "#000" }} />
            <CommandList>
              <CommandEmpty style={{ color: "rgba(0,0,0,0.55)" }}>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {products.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.name} ${p.brand}`}
                    onSelect={() => {
                      onChange(p.id === value ? (clearable ? null : p.id) : p.id)
                      setOpen(false)
                    }}
                    style={{ color: "#000" }}
                  >
                    <Check
                      className={cn("shrink-0", p.id === value ? "opacity-100" : "opacity-0")}
                    />
                    <span className="flex-1 min-w-0 truncate">
                      <span className="font-medium" style={{ color: "#000" }}>{p.name}</span>
                      <span className="ml-1.5" style={{ color: "rgba(0,0,0,0.55)" }}>{p.brand}</span>
                    </span>
                    <span className="text-[10px] uppercase tracking-wider shrink-0" style={{ color: "rgba(0,0,0,0.45)" }}>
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
