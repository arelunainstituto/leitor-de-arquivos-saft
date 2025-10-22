/**
 * Utilitários de formatação para o sistema SAF-T
 */

/**
 * Formata um valor monetário em euros
 * @param value Valor numérico
 * @returns String formatada (ex: "1.234,56 €")
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR'
  }).format(value);
}

/**
 * Formata uma data no formato português DD/MM/YYYY
 * @param date Data a formatar
 * @returns String formatada (ex: "15/01/2024")
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  
  return `${day}/${month}/${year}`;
}

/**
 * Formata um NIF português com espaços
 * @param nif NIF a formatar
 * @returns String formatada (ex: "123 456 789")
 */
export function formatNIF(nif: string): string {
  // Remover espaços existentes
  const cleanNIF = nif.replace(/\s/g, '');
  
  // Verificar se tem 9 dígitos
  if (cleanNIF.length !== 9) {
    return nif; // Retornar como está se inválido
  }
  
  // Formatar: XXX XXX XXX
  return `${cleanNIF.slice(0, 3)} ${cleanNIF.slice(3, 6)} ${cleanNIF.slice(6, 9)}`;
}

/**
 * Formata uma percentagem
 * @param value Valor numérico
 * @returns String formatada (ex: "23,00%")
 */
export function formatPercentage(value: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value / 100);
}

/**
 * Parsea uma data em formato português DD/MM/YYYY ou DD-MM-YYYY
 * @param dateStr String com a data
 * @returns Objeto Date
 */
export function parsePortugueseDate(dateStr: string): Date {
  // Aceitar DD/MM/YYYY ou DD-MM-YYYY
  const regex = /^(\d{2})[-/](\d{2})[-/](\d{4})$/;
  const match = dateStr.match(regex);
  
  if (!match) {
    throw new Error(`Formato de data inválido: ${dateStr}. Use DD/MM/YYYY ou DD-MM-YYYY`);
  }
  
  const day = parseInt(match[1]!, 10);
  const month = parseInt(match[2]!, 10) - 1; // Mês começa em 0
  const year = parseInt(match[3]!, 10);
  
  const date = new Date(year, month, day);
  
  // Validar se a data é válida
  if (date.getDate() !== day || date.getMonth() !== month || date.getFullYear() !== year) {
    throw new Error(`Data inválida: ${dateStr}`);
  }
  
  return date;
}

/**
 * Formata um período fiscal no formato YYYY-MM
 * @param year Ano
 * @param month Mês (1-12)
 * @returns String formatada (ex: "2024-01")
 */
export function formatPeriod(year: number, month: number): string {
  const monthStr = String(month).padStart(2, '0');
  return `${year}-${monthStr}`;
}

/**
 * Parsea um período fiscal no formato YYYY-MM
 * @param periodLabel String do período
 * @returns Objeto com year e month
 */
export function parsePeriod(periodLabel: string): { year: number; month: number } {
  const regex = /^(\d{4})-(\d{2})$/;
  const match = periodLabel.match(regex);
  
  if (!match) {
    throw new Error(`Formato de período inválido: ${periodLabel}. Use YYYY-MM`);
  }
  
  const year = parseInt(match[1]!, 10);
  const month = parseInt(match[2]!, 10);
  
  if (month < 1 || month > 12) {
    throw new Error(`Mês inválido: ${month}. Deve estar entre 1 e 12`);
  }
  
  return { year, month };
}

/**
 * Trunca uma string adicionando reticências se exceder o comprimento
 * @param str String a truncar
 * @param maxLength Comprimento máximo
 * @returns String truncada
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) {
    return str;
  }
  
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Capitaliza a primeira letra de cada palavra
 * @param str String a capitalizar
 * @returns String capitalizada
 */
export function capitalize(str: string): string {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
