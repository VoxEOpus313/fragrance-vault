import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatVolume(volume: number | null | undefined): string {
  if (!volume) return "N/A"
  return `${volume}ml`
}

export function formatIntensity(intensity: string | null | undefined): string {
  if (!intensity) return "Unknown"
  return intensity.charAt(0).toUpperCase() + intensity.slice(1)
}

export function formatCategory(cat: string | undefined): string {
  if (!cat) return ""
  return cat.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}
