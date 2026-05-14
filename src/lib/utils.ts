import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getBaseUrl() {
  if (typeof window !== 'undefined') return ''; // Browser should use relative path

  // Server-side should always use local loopback for MergedSite to avoid DNS/SSL issues
  const port = process.env.PORT || 3000;
  return `http://localhost:${port}`;
}
