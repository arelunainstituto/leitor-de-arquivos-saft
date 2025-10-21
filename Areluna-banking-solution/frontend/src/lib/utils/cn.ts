/**
 * Utility para combinar classes CSS condicionalmente
 * Similar ao clsx/classnames mas mais simples
 */
export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(" ");
}

