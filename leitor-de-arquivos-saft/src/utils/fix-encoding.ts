/**
 * 🔧 FIX ENCODING UTILITY
 * 
 * Corrige strings corrompidas por leitura incorreta de encoding (ISO-8859-1 <-> UTF-8).
 * Detecta presença de caracteres ilegíveis (�) e tenta reconstruir o texto.
 * Pode ser usado em dados vindos de XML, CSV, APIs, banco de dados, etc.
 */

/**
 * Corrige uma string individual com problema de encoding
 */
export function fixEncoding(str: string | null | undefined): string {
  if (!str) return '';
  
  try {
    // Se tiver o caractere de substituição (�) ou parecer corrompido
    if (str.includes('�') || hasCorruptedChars(str)) {
      // Tenta converter de volta: UTF-8 interpretado erroneamente como ISO-8859-1
      const fixed = decodeURIComponent(escape(str));
      
      // Se ainda tiver problemas, tenta outra abordagem
      if (fixed.includes('�')) {
        return fixUsingBuffer(str);
      }
      
      return fixed;
    }
    
    return str;
  } catch (error) {
    // Se falhar, retorna a string original
    return str;
  }
}

/**
 * Verifica se a string tem caracteres corrompidos típicos de problemas de encoding
 */
function hasCorruptedChars(str: string): boolean {
  // Padrões comuns de corrupção UTF-8 → ISO-8859-1
  const corruptedPatterns = [
    /Ã§/g,  // ç mal interpretado
    /Ã£/g,  // ã mal interpretado
    /Ã¡/g,  // á mal interpretado
    /Ã©/g,  // é mal interpretado
    /Ã­/g,  // í mal interpretado
    /Ã³/g,  // ó mal interpretado
    /Ãº/g,  // ú mal interpretado
    /Ã /g,  // à mal interpretado
    /Ãª/g,  // ê mal interpretado
    /Ã´/g,  // ô mal interpretado
    /Ã‡/g,  // Ç mal interpretado
    /Ã'/g,  // Ó mal interpretado
  ];
  
  return corruptedPatterns.some(pattern => pattern.test(str));
}

/**
 * Tenta corrigir usando Buffer (se disponível no ambiente Node.js)
 */
function fixUsingBuffer(str: string): string {
  try {
    // Converte para Buffer como Latin1 e depois lê como UTF-8
    const buffer = Buffer.from(str, 'latin1');
    return buffer.toString('utf8');
  } catch {
    return str;
  }
}

/**
 * Corrige recursivamente todos os valores string de um objeto
 */
export function fixObjectEncoding<T>(obj: T): T {
  if (!obj) return obj;
  
  if (typeof obj === 'string') {
    return fixEncoding(obj) as unknown as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => fixObjectEncoding(item)) as unknown as T;
  }
  
  if (typeof obj === 'object') {
    const fixed: any = {};
    for (const [key, value] of Object.entries(obj)) {
      fixed[key] = fixObjectEncoding(value);
    }
    return fixed;
  }
  
  return obj;
}

/**
 * Corrige encoding de um array de strings
 */
export function fixArrayEncoding(arr: string[]): string[] {
  return arr.map(str => fixEncoding(str));
}

/**
 * Mapa de correções conhecidas para caracteres portugueses comuns
 */
const KNOWN_FIXES: Record<string, string> = {
  '\u00C3\u00A7': 'ç', // Ã§ → ç
  '\u00C3\u00A3': 'ã', // Ã£ → ã
  '\u00C3\u00A1': 'á', // Ã¡ → á
  '\u00C3\u00A9': 'é', // Ã© → é
  '\u00C3\u00AD': 'í', // Ã­ → í
  '\u00C3\u00B3': 'ó', // Ã³ → ó
  '\u00C3\u00BA': 'ú', // Ãº → ú
  '\u00C3\u0020': 'à', // Ã  → à
  '\u00C3\u00AA': 'ê', // Ãª → ê
  '\u00C3\u00B4': 'ô', // Ã´ → ô
  '\u00C3\u0087': 'Ç', // Ã‡ → Ç
  '\u00C3\u0093': 'Ó', // Ã" → Ó
  '\u00C3\u0081': 'Á', // Ã → Á
  '\u00C3\u0083': 'Ã', // Ãƒ → Ã
  '\u20AC': '€',       // € symbol
  '\u00C3\u00A2': 'â', // Ã¢ → â
  '\u00C3\u00B5': 'õ', // Ãµ → õ
  '\u00C3\u00BC': 'ü', // Ã¼ → ü
  '\u00C3\u00B1': 'ñ', // Ã± → ñ
};

/**
 * Aplica correções conhecidas baseadas em mapa
 */
export function applyKnownFixes(str: string): string {
  if (!str) return '';
  
  let fixed = str;
  for (const [wrong, correct] of Object.entries(KNOWN_FIXES)) {
    fixed = fixed.replace(new RegExp(wrong, 'g'), correct);
  }
  
  return fixed;
}

/**
 * Função principal que tenta todas as estratégias de correção
 */
export function smartFixEncoding(str: string | null | undefined): string {
  if (!str) return '';
  
  // 1. Tenta correção padrão
  let fixed = fixEncoding(str);
  
  // 2. Se ainda tiver problemas, aplica correções conhecidas
  if (fixed.includes('�') || hasCorruptedChars(fixed)) {
    fixed = applyKnownFixes(fixed);
  }
  
  // 3. Última tentativa: se ainda tiver �, tenta o buffer
  if (fixed.includes('�')) {
    fixed = fixUsingBuffer(str);
  }
  
  return fixed;
}

/**
 * Validação: verifica se a string parece estar bem codificada
 */
export function isProperlyEncoded(str: string): boolean {
  if (!str) return true;
  
  // Não deve ter caracteres de substituição
  if (str.includes('�')) return false;
  
  // Não deve ter padrões corrompidos
  if (hasCorruptedChars(str)) return false;
  
  return true;
}

/**
 * Logger para debug de problemas de encoding
 */
export function debugEncoding(str: string, label: string = 'String'): void {
  console.log(`\n🔍 DEBUG ENCODING: ${label}`);
  console.log('Original:', str);
  console.log('Has �:', str.includes('�'));
  console.log('Has corrupted patterns:', hasCorruptedChars(str));
  console.log('Fixed:', smartFixEncoding(str));
  console.log('Bytes:', Array.from(str).map(c => c.charCodeAt(0).toString(16)).join(' '));
}

// Exportar tudo
export default {
  fixEncoding,
  fixObjectEncoding,
  fixArrayEncoding,
  smartFixEncoding,
  applyKnownFixes,
  isProperlyEncoded,
  debugEncoding
};

