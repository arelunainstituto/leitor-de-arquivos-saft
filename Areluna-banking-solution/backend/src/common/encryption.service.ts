import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly algorithm = 'aes-256-cbc';
  private readonly key: Buffer;

  constructor() {
    const encryptionKey = process.env.ENCRYPTION_KEY;
    
    if (!encryptionKey) {
      throw new Error(
        'ENCRYPTION_KEY não configurada. Execute: openssl rand -hex 32',
      );
    }

    if (encryptionKey.length !== 64) {
      throw new Error(
        'ENCRYPTION_KEY deve ter 64 caracteres hexadecimais (32 bytes)',
      );
    }

    this.key = Buffer.from(encryptionKey, 'hex');
    this.logger.log('✅ EncryptionService inicializado');
  }

  /**
   * Encripta um texto usando AES-256-CBC
   */
  encrypt(text: string): string {
    try {
      // Gerar IV aleatório (16 bytes)
      const iv = crypto.randomBytes(16);
      
      // Criar cipher
      const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
      
      // Encriptar
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      // Retornar IV + texto encriptado (separados por ':')
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      this.logger.error('Erro ao encriptar:', error);
      throw new Error('Falha na encriptação');
    }
  }

  /**
   * Desencripta um texto encriptado
   */
  decrypt(encryptedText: string): string {
    try {
      // Separar IV e texto encriptado
      const parts = encryptedText.split(':');
      
      if (parts.length !== 2) {
        throw new Error('Formato inválido de texto encriptado');
      }

      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];
      
      // Criar decipher
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      
      // Desencriptar
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      this.logger.error('Erro ao desencriptar:', error);
      throw new Error('Falha na desencriptação');
    }
  }

  /**
   * Verifica se um texto está encriptado (formato válido)
   */
  isEncrypted(text: string): boolean {
    try {
      const parts = text.split(':');
      return parts.length === 2 && parts[0].length === 32 && parts[1].length > 0;
    } catch {
      return false;
    }
  }

  /**
   * Hash one-way usando SHA-256 (para passwords, IDs, etc)
   */
  hash(text: string): string {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  /**
   * Gera uma string aleatória segura
   */
  generateRandomString(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }
}

