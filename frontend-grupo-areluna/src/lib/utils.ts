import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formatação de moeda para Portugal (EUR)
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Formatação de números para Portugal
export function formatNumber(number: number): string {
  return new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(number)
}

// Formatação de percentagem para Portugal
export function formatPercentage(number: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(number / 100)
}

// Formatação de data para Portugal (dd/mm/aaaa)
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dateObj)
}

// Formatação de data e hora para Portugal
export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(dateObj)
}

// Formatação de data relativa (há 2 dias, etc.)
export function formatRelativeDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const rtf = new Intl.RelativeTimeFormat('pt-PT', { numeric: 'auto' })
  
  const now = new Date()
  const diffInSeconds = Math.floor((dateObj.getTime() - now.getTime()) / 1000)
  
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ]
  
  for (const interval of intervals) {
    const count = Math.floor(Math.abs(diffInSeconds) / interval.seconds)
    if (count >= 1) {
      return rtf.format(diffInSeconds < 0 ? -count : count, interval.label as Intl.RelativeTimeFormatUnit)
    }
  }
  
  return 'agora'
}

// Formatação de números grandes (1K, 1M, etc.)
export function formatCompactNumber(number: number): string {
  return new Intl.NumberFormat('pt-PT', {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(number)
}

// Validação e formatação de NIF português
export function formatNIF(nif: string): string {
  const cleanNIF = nif.replace(/\D/g, '')
  if (cleanNIF.length === 9) {
    return `${cleanNIF.slice(0, 3)} ${cleanNIF.slice(3, 6)} ${cleanNIF.slice(6)}`
  }
  return nif
}

// Validação de NIF português
export function validateNIF(nif: string): boolean {
  const cleanNIF = nif.replace(/\D/g, '')
  
  if (cleanNIF.length !== 9) return false
  
  const digits = cleanNIF.split('').map(Number)
  const checkDigit = digits[8]
  
  let sum = 0
  for (let i = 0; i < 8; i++) {
    sum += digits[i] * (9 - i)
  }
  
  const remainder = sum % 11
  const calculatedCheckDigit = remainder < 2 ? 0 : 11 - remainder
  
  return calculatedCheckDigit === checkDigit
}

// Formatação de código postal português
export function formatPostalCode(code: string): string {
  const cleanCode = code.replace(/\D/g, '')
  if (cleanCode.length === 7) {
    return `${cleanCode.slice(0, 4)}-${cleanCode.slice(4)}`
  }
  return code
}