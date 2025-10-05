/**
 * Utility functions for Portuguese (Portugal) formatting standards
 */

/**
 * Format currency to Euro (Portuguese Portugal format)
 */
export function formatCurrency(value: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format number with Portuguese Portugal standards
 */
export function formatNumber(value: number, decimals: number = 0): string {
  return new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format percentage with Portuguese Portugal standards
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/**
 * Format date to Portuguese Portugal format (DD/MM/YYYY)
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(dateObj);
}

/**
 * Format date and time to Portuguese Portugal format (DD/MM/YYYY HH:mm)
 */
export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj);
}

/**
 * Format relative time in Portuguese
 */
export function formatRelativeTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  
  if (diffInMinutes < 1) return 'agora';
  if (diffInMinutes < 60) return `${diffInMinutes} min atrás`;
  if (diffInHours < 24) return `${diffInHours}h atrás`;
  if (diffInDays < 7) return `${diffInDays} dias atrás`;
  
  return formatDate(dateObj);
}

/**
 * Parse currency string to number (Portuguese Portugal format)
 */
export function parseCurrency(value: string): number {
  if (!value) return 0;
  
  // Remove currency symbols and spaces (EUR format)
  const cleanValue = value
    .replace(/[€\s]/g, '')
    .replace(/\./g, '') // Remove thousand separators
    .replace(',', '.'); // Replace decimal comma with dot
  
  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Validate and format Portuguese NIF (Número de Identificação Fiscal)
 */
export function formatNIF(nif: string): string {
  const cleanNIF = nif.replace(/\D/g, '');
  if (cleanNIF.length !== 9) return nif;
  
  return cleanNIF.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
}

/**
 * Validate and format Portuguese postal code
 */
export function formatPostalCode(postalCode: string): string {
  const cleanCode = postalCode.replace(/\D/g, '');
  if (cleanCode.length !== 7) return postalCode;
  
  return cleanCode.replace(/(\d{4})(\d{3})/, '$1-$2');
}