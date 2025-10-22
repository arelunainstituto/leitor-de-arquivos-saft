import { describe, it, expect } from 'vitest';
import { 
  formatCurrency, 
  formatDate, 
  formatNIF, 
  formatPercentage,
  parsePortugueseDate 
} from '../../../src/utils/formatters.js';

describe('Formatters Utils', () => {
  describe('formatCurrency', () => {
    it('deve formatar valor monetário em euros', () => {
      expect(formatCurrency(1234.56)).toBe('1.234,56 €');
      expect(formatCurrency(100)).toBe('100,00 €');
      expect(formatCurrency(0.5)).toBe('0,50 €');
    });
    
    it('deve lidar com valores negativos', () => {
      expect(formatCurrency(-500.25)).toBe('-500,25 €');
    });
    
    it('deve lidar com zero', () => {
      expect(formatCurrency(0)).toBe('0,00 €');
    });
    
    it('deve arredondar corretamente', () => {
      expect(formatCurrency(1234.567)).toBe('1.234,57 €');
      expect(formatCurrency(1234.564)).toBe('1.234,56 €');
    });
  });
  
  describe('formatDate', () => {
    it('deve formatar data em formato português', () => {
      const date = new Date('2024-01-15');
      expect(formatDate(date)).toBe('15/01/2024');
    });
    
    it('deve formatar data de string ISO', () => {
      expect(formatDate('2024-12-31')).toBe('31/12/2024');
    });
    
    it('deve lidar com datas no início do ano', () => {
      expect(formatDate('2024-01-01')).toBe('01/01/2024');
    });
  });
  
  describe('formatNIF', () => {
    it('deve formatar NIF com espaços', () => {
      expect(formatNIF('123456789')).toBe('123 456 789');
    });
    
    it('deve lidar com NIF já formatado', () => {
      expect(formatNIF('123 456 789')).toBe('123 456 789');
    });
    
    it('deve lidar com NIF inválido (comprimento errado)', () => {
      expect(formatNIF('12345')).toBe('12345');
    });
  });
  
  describe('formatPercentage', () => {
    it('deve formatar percentagem com 2 casas decimais', () => {
      expect(formatPercentage(23)).toBe('23,00%');
      expect(formatPercentage(13)).toBe('13,00%');
      expect(formatPercentage(6)).toBe('6,00%');
    });
    
    it('deve lidar com percentagens decimais', () => {
      expect(formatPercentage(23.5)).toBe('23,50%');
      expect(formatPercentage(13.75)).toBe('13,75%');
    });
    
    it('deve lidar com zero', () => {
      expect(formatPercentage(0)).toBe('0,00%');
    });
  });
  
  describe('parsePortugueseDate', () => {
    it('deve parsear data em formato DD/MM/YYYY', () => {
      const date = parsePortugueseDate('15/01/2024');
      expect(date.getFullYear()).toBe(2024);
      expect(date.getMonth()).toBe(0); // Janeiro = 0
      expect(date.getDate()).toBe(15);
    });
    
    it('deve parsear data em formato DD-MM-YYYY', () => {
      const date = parsePortugueseDate('31-12-2024');
      expect(date.getFullYear()).toBe(2024);
      expect(date.getMonth()).toBe(11); // Dezembro = 11
      expect(date.getDate()).toBe(31);
    });
    
    it('deve lançar erro para formato inválido', () => {
      expect(() => parsePortugueseDate('2024-01-15')).toThrow();
      expect(() => parsePortugueseDate('invalid')).toThrow();
    });
  });
});

