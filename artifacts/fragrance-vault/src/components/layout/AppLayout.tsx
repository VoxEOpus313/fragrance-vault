import React from "react"
import { Link, useLocation } from "wouter"
import { Beaker, Layers, List, PlusCircle, Sparkles, Wand2, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation()

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/wear-today", label: "Wear Today", icon: Sparkles },
    { href: "/collection", label: "Collection", icon: List },
    { href: "/add", label: "Add Product", icon: PlusCircle },
    { href: "/layering", label: "Layering", icon: Layers },
    { href: "/ai-layering-studio", label: "AI Layering Studio", icon: Wand2 },
  ]

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full bg-background relative overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 flex-shrink-0 bg-card border-r border-border md:min-h-[100dvh] flex flex-col relative z-10">
        <div className="p-6 md:p-8 flex-shrink-0">
          {/* Brand logo — links back to wardrobe entrance */}
          <Link href="/" className="flex items-center gap-3 no-underline">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
              <Beaker size={18} strokeWidth={2.5} />
            </div>
            <span className="font-serif text-2xl font-semibold tracking-tight text-foreground">
              Vincere
            </span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 md:px-6 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-4 md:pb-0 hide-scrollbar">
          {navItems.map((item) => {
            const isActive =
              location === item.href ||
              (item.href !== "/dashboard" && location.startsWith(item.href))
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 cursor-pointer whitespace-nowrap",
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon size={18} className={isActive ? "text-primary" : "text-muted-foreground"} />
                  <span>{item.label}</span>
                </div>
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main
        className="flex-1 w-full overflow-y-auto relative z-0 hide-scrollbar transition-colors duration-300"
        style={
          location.startsWith("/collection") ? { background: "#4c4c58" } :
          location.startsWith("/ai-layering-studio") ? { background: "#ede9fb" } :
          undefined
        }
      >
        <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 min-h-full">
          {children}
        </div>
      </main>
    </div>
  )
}
