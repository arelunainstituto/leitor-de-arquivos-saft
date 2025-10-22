/**
 * 📖 READ FILE UTF-8 UTILITY
 * 
 * Lê arquivos garantindo encoding UTF-8 correto
 * Detecta automaticamente se o arquivo está em ISO-8859-1 (Latin1)
 * e converte para UTF-8 se necessário
 */

import { promises as fs, readFileSync } from 'fs';
import { smartFixEncoding } from './fix-encoding.js';

/**
 * Lê um arquivo de texto garantindo decodificação UTF-8 correta.
 * Se detectar caracteres corrompidos (�), tenta Latin1 → UTF-8.
 */
export async function readFileUTF8(path: string): Promise<string> {
  // Ler como buffer bruto
  const buffer = await fs.readFile(path);
  
  // Tentar UTF-8 primeiro
  let text = buffer.toString('utf8');
  
  // Se tiver caracteres de substituição (�), o arquivo está em Windows-1252/ISO-8859-1
  if (text.includes('�') || hasCorruptedChars(text)) {
    console.log('⚠️ Arquivo com problemas de encoding detectado, tentando Latin1...');
    
    // Ler o buffer raw como binary e depois aplicar correção caractere por caractere
    text = buffer.toString('binary');
    
    // Aplicar smartFixEncoding em todo o texto
    text = smartFixEncoding(text);
  }
  
  return text;
}

/**
 * Versão síncrona da leitura UTF-8
 */
export function readFileUTF8Sync(path: string): string {
  // Ler como buffer bruto
  const buffer = readFileSync(path);
  
  // Tentar UTF-8 primeiro
  let text = buffer.toString('utf8');
  
  // Se tiver caracteres de substituição (�), tenta Latin1
  if (text.includes('�') || hasCorruptedChars(text)) {
    console.log('⚠️ Arquivo com problemas de encoding detectado, tentando Latin1...');
    text = buffer.toString('latin1');
    
    // Agora converte para UTF-8 correto
    const utf8Buffer = Buffer.from(text, 'latin1');
    text = utf8Buffer.toString('utf8');
  }
  
  // Aplica correção adicional se necessário
  if (text.includes('�') || hasCorruptedChars(text)) {
    text = smartFixEncoding(text);
  }
  
  return text;
}

/**
 * Detecta padrões de encoding corrompido
 */
function hasCorruptedChars(text: string): boolean {
  // Padrões típicos de UTF-8 mal interpretado como Latin1
  const patterns = [
    /Ã§/,  // ç
    /Ã£/,  // ã
    /Ã¡/,  // á
    /Ã©/,  // é
    /Ã­/,  // í
    /Ã³/,  // ó
    /Ãº/,  // ú
    /Ã /,  // à
    /Ãª/,  // ê
    /Ã´/,  // ô
    /Ã‡/,  // Ç
  ];
  
  return patterns.some(p => p.test(text));
}

/**
 * Detecta o encoding de um arquivo XML pelo BOM ou declaração
 */
export async function detectXMLEncoding(path: string): Promise<string> {
  const buffer = await fs.readFile(path);
  
  // Verificar BOM (Byte Order Mark)
  if (buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
    return 'utf8';
  }
  
  // Ler primeiros bytes como ASCII para verificar declaração XML
  const header = buffer.slice(0, 200).toString('ascii');
  const encodingMatch = header.match(/encoding=["']([^"']+)["']/i);
  
  if (encodingMatch) {
    const encoding = encodingMatch[1].toLowerCase();
    
    // Mapear nomes comuns
    if (encoding === 'iso-8859-1' || encoding === 'latin1') {
      return 'latin1';
    }
    if (encoding === 'utf-8') {
      return 'utf8';
    }
    
    return encoding;
  }
  
  // Default: assumir UTF-8
  return 'utf8';
}

export default {
  readFileUTF8,
  readFileUTF8Sync,
  detectXMLEncoding
};

