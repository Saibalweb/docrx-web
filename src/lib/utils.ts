import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a prescription's integer id as a human-friendly RX number
 * for display on screen and print (e.g. 123 -> "RX-000123").
 */
export function formatRxNumber(id: string | number): string {
  return `RX-${String(id).padStart(6, "0")}`
}
