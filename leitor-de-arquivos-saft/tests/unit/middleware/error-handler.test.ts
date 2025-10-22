import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import {
  errorHandler,
  asyncHandler,
  SAFTError,
  ValidationError,
  ParseError,
  FileError,
  DatabaseError
} from '../../../src/middleware/error-handler.js';

describe('Error Handler Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: ReturnType<typeof vi.fn>;
  let statusMock: ReturnType<typeof vi.fn>;
  
  beforeEach(() => {
    jsonMock = vi.fn();
    statusMock = vi.fn().mockReturnValue({ json: jsonMock });
    
    mockRequest = {
      originalUrl: '/api/test',
      method: 'POST',
      ip: '127.0.0.1',
      get: vi.fn().mockReturnValue('Test Agent')
    };
    
    mockResponse = {
      status: statusMock,
      json: jsonMock
    } as Partial<Response>;
    
    mockNext = vi.fn();
  });
  
  describe('SAFTError', () => {
    it('deve criar erro com propriedades corretas', () => {
      const error = new SAFTError('Test error', 400, 'TEST_ERROR');
      
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('TEST_ERROR');
      expect(error.isOperational).toBe(true);
      expect(error.name).toBe('SAFTError');
    });
    
    it('deve usar valores padrão', () => {
      const error = new SAFTError('Test error');
      
      expect(error.statusCode).toBe(500);
      expect(error.code).toBe('SAFT_ERROR');
    });
  });
  
  describe('ValidationError', () => {
    it('deve criar erro de validação', () => {
      const error = new ValidationError('Invalid data');
      
      expect(error.name).toBe('ValidationError');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.message).toBe('Invalid data');
    });
    
    it('deve aceitar detalhes adicionais', () => {
      const details = { field: 'email', issue: 'invalid format' };
      const error = new ValidationError('Validation failed', details);
      
      expect((error as any).details).toEqual(details);
    });
  });
  
  describe('ParseError', () => {
    it('deve criar erro de parsing', () => {
      const error = new ParseError('XML parse failed', 10, 25);
      
      expect(error.name).toBe('ParseError');
      expect(error.statusCode).toBe(422);
      expect(error.code).toBe('PARSE_ERROR');
      expect((error as any).line).toBe(10);
      expect((error as any).column).toBe(25);
    });
    
    it('deve funcionar sem linha e coluna', () => {
      const error = new ParseError('Parse error');
      
      expect(error.message).toBe('Parse error');
      expect((error as any).line).toBeUndefined();
    });
  });
  
  describe('FileError', () => {
    it('deve criar erro de arquivo', () => {
      const error = new FileError('File not found', 'test.xml');
      
      expect(error.name).toBe('FileError');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('FILE_ERROR');
      expect((error as any).filename).toBe('test.xml');
    });
  });
  
  describe('DatabaseError', () => {
    it('deve criar erro de database', () => {
      const error = new DatabaseError('Connection failed', 'connect');
      
      expect(error.name).toBe('DatabaseError');
      expect(error.statusCode).toBe(500);
      expect(error.code).toBe('DATABASE_ERROR');
      expect((error as any).operation).toBe('connect');
    });
  });
  
  describe('errorHandler', () => {
    it('deve lidar com SAFTError corretamente', () => {
      const error = new SAFTError('Test error', 400, 'TEST_ERROR');
      
      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'TEST_ERROR',
            message: 'Test error',
            statusCode: 400
          })
        })
      );
    });
    
    it('deve lidar com ValidationError', () => {
      const error = new ValidationError('Invalid input');
      
      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 'VALIDATION_ERROR'
          })
        })
      );
    });
    
    it('deve usar statusCode 500 para erros desconhecidos', () => {
      const error = new Error('Unknown error') as any;
      
      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(statusMock).toHaveBeenCalledWith(500);
    });
    
    it('deve incluir timestamp e path na resposta', () => {
      const error = new SAFTError('Test');
      
      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(String),
          path: '/api/test',
          method: 'POST'
        })
      );
    });
  });
  
  describe('asyncHandler', () => {
    it('deve chamar a função e resolver', async () => {
      const mockFn = vi.fn().mockResolvedValue('success');
      const wrappedFn = asyncHandler(mockFn);
      
      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(mockFn).toHaveBeenCalledWith(mockRequest, mockResponse, mockNext);
      expect(mockNext).not.toHaveBeenCalled();
    });
    
    it('deve chamar next com erro se a função rejeitar', async () => {
      const testError = new Error('Async error');
      const mockFn = vi.fn().mockRejectedValue(testError);
      const wrappedFn = asyncHandler(mockFn);
      
      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(mockNext).toHaveBeenCalledWith(testError);
    });
    
    it('deve lidar com funções síncronas que lançam erro', async () => {
      const testError = new Error('Sync error');
      const mockFn = vi.fn().mockImplementation(() => {
        throw testError;
      });
      const wrappedFn = asyncHandler(mockFn);
      
      await wrappedFn(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );
      
      expect(mockNext).toHaveBeenCalledWith(testError);
    });
  });
});

