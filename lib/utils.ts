import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function triggerHaptic() {
  if ((window as any).hapticsEnabled !== false && navigator.vibrate) {
    navigator.vibrate(20);
  }
}
