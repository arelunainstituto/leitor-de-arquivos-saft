/**
 * Utilidades para validação e formatação de IBAN
 */

/**
 * Valida um IBAN
 */
export function validateIBAN(iban: string): boolean {
  // Remove espaços e converte para maiúsculas
  const cleanIban = iban.replace(/\s/g, "").toUpperCase();

  // Verifica formato básico
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/.test(cleanIban)) {
    return false;
  }

  // Move os primeiros 4 caracteres para o final
  const rearranged = cleanIban.slice(4) + cleanIban.slice(0, 4);

  // Converte letras para números (A=10, B=11, ..., Z=35)
  const numericString = rearranged
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return (code - 55).toString();
      }
      return char;
    })
    .join("");

  // Calcula mod 97
  let remainder = numericString;
  while (remainder.length > 2) {
    const block = remainder.slice(0, 9);
    remainder = (parseInt(block, 10) % 97).toString() + remainder.slice(9);
  }

  return parseInt(remainder, 10) % 97 === 1;
}

/**
 * Formata um IBAN adicionando espaços
 */
export function formatIBAN(iban: string): string {
  const cleanIban = iban.replace(/\s/g, "").toUpperCase();
  return cleanIban.replace(/(.{4})/g, "$1 ").trim();
}

/**
 * Extrai o código do país de um IBAN
 */
export function getIBANCountry(iban: string): string {
  const cleanIban = iban.replace(/\s/g, "").toUpperCase();
  return cleanIban.slice(0, 2);
}

/**
 * Máscara IBAN parcial (esconde parte do número)
 */
export function maskIBAN(iban: string): string {
  const cleanIban = iban.replace(/\s/g, "").toUpperCase();
  if (cleanIban.length < 8) return cleanIban;
  
  const start = cleanIban.slice(0, 4);
  const end = cleanIban.slice(-4);
  const middle = "*".repeat(cleanIban.length - 8);
  
  return formatIBAN(start + middle + end);
}

