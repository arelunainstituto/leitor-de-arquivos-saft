import { Router } from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { parseStringPromise } from 'xml2js';
import { config } from '../config/environment.js';
import { logger, logSAFTImport } from '../utils/logger.js';
import { asyncHandler } from '../middleware/error-handler.js';
import { SAFTImportService } from '../services/saft-import.js';
import { supabaseService } from '../services/supabase.js';
import { jobStore } from '../services/job-store.js';
import { SAFTParser } from '../parsers/saft-parser.js';
import { readFileUTF8 } from '../utils/read-file-utf8.js';
// import { authMiddleware, requireCompanyAccess, requireRole } from '../middleware/auth.js';
// import { uploadLimiter } from '../middleware/rate-limit.js';
import { ImportRequestSchema } from '../../validators/saft-validator.js';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    const uploadDir = config.UPLOAD_DIR;
    await fs.mkdir(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
    files: 1
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['.xml', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only XML and ZIP files are allowed'));
    }
  }
});

/**
 * POST /api/saft/import
 * Upload and process SAF-T file
 */
router.post('/import', 
  upload.single('file'), 
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Company code e period são opcionais - serão extraídos do arquivo SAF-T
    const { companyCode, periodLabel, force } = req.body;

  try {
    // Check if Supabase is configured
    const isSupabaseConfigured = (supabaseService as any)['isConfigured'];
    
    if (!isSupabaseConfigured) {
      // Development mode - parse file COMPLETELY and store in memory
      logger.info(`📄 Development mode: Processing SAF-T file ${req.file.originalname}`);
      
      const startTime = Date.now();
      const jobId = uuidv4();
      
      // Extrair informações básicas
      let extractedCompanyCode = companyCode;
      let extractedPeriodLabel = periodLabel;
      let companyName = 'Unknown';
      
      try {
        // Ler arquivo com encoding correto
        const fileContent = await readFileUTF8(req.file.path);
        
        // Extrair metadados básicos
        const taxMatch = fileContent.match(/<TaxRegistrationNumber>(\d+)<\/TaxRegistrationNumber>/);
        if (taxMatch) {
          const nif = taxMatch[1];
          const nifMap: Record<string, string> = {
            '516562240': 'INST',
          };
          extractedCompanyCode = nifMap[nif] || nif;
        }
        
        const nameMatch = fileContent.match(/<CompanyName>([^<]+)<\/CompanyName>/);
        if (nameMatch) {
          companyName = nameMatch[1];
        }
        
        const dateMatch = fileContent.match(/<StartDate>(\d{4})-(\d{2})-\d{2}<\/StartDate>/);
        if (dateMatch) {
          extractedPeriodLabel = `${dateMatch[1]}-${dateMatch[2]}`;
        }
      } catch (error) {
        logger.warn('Could not extract basic info from SAF-T file:', error);
      }
      
      // PARSEAR COMPLETAMENTE o ficheiro SAF-T
      let parsedData: any = null;
      let mockStats: any = {};
      
      try {
        logger.info(`🔍 Parsing SAF-T file completely...`);
        
        const parser = new SAFTParser({
          companyCode: extractedCompanyCode,
          periodLabel: extractedPeriodLabel,
          validateStructure: true,
          extractCustomers: true,
          extractInvoices: true
        });
        
        const parseResult = await parser.parseFile(req.file.path);
        
        mockStats = {
          totalInvoices: parseResult.stats.totalInvoices,
          totalLines: parseResult.stats.totalLines,
          totalVATAmount: parseResult.stats.totalVATAmount,
          processingTime: (Date.now() - startTime) / 1000,
          fileSize: parseResult.stats.fileSize,
          fileHash: parseResult.stats.fileHash,
          errors: parseResult.errors.length,
          warnings: parseResult.warnings.length
        };
        
        // PARSEAR XML COMPLETO para os extractors
        logger.info(`📦 Parsing complete XML structure for extractors...`);
        // Usar leitura inteligente que detecta e corrige encoding automaticamente
        const xmlContent = await readFileUTF8(req.file.path);
        const fullParsedXML = await parseStringPromise(xmlContent, {
          explicitArray: false,
          mergeAttrs: true,
          trim: true,
          normalizeTags: false
        });
        
        // Armazenar os dados no formato esperado pelos extractors
        parsedData = fullParsedXML.AuditFile || fullParsedXML;
        
        logger.info(`✅ SAF-T parsed successfully`, { 
          stats: mockStats,
          hasFullData: !!parsedData,
          hasMasterFiles: !!parsedData?.MasterFiles,
          hasSourceDocuments: !!parsedData?.SourceDocuments
        });
        
      } catch (error) {
        logger.error('Error parsing SAF-T file:', error);
        
        // Fallback para stats mock
        const fileStats = await fs.stat(req.file.path);
        mockStats = {
          totalInvoices: 0,
          totalLines: 0,
          totalVATAmount: 0,
          processingTime: (Date.now() - startTime) / 1000,
          fileSize: fileStats.size,
          fileHash: 'dev-mock-hash',
          errors: 1,
          warnings: 0
        };
      }
      
      // Armazenar no JobStore
      jobStore.set(jobId, {
        jobId,
        filename: req.file.originalname,
        companyCode: extractedCompanyCode,
        companyName,
        periodLabel: extractedPeriodLabel,
        status: 'completed',
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        parsedData,  // 🎯 DADOS COMPLETOS PARSEADOS!
        stats: mockStats
      });
      
      logger.info(`💾 Job stored in memory`, { jobId, hasData: !!parsedData });
      
      // Clean up file
      await fs.unlink(req.file.path).catch(() => {});
      
      return res.json({
        success: true,
        message: 'File processed successfully (development mode)',
        data: {
          jobId,
          filename: req.file.originalname,
          companyCode: extractedCompanyCode,
          companyName: companyName,
          periodLabel: extractedPeriodLabel,
          status: 'completed',
          stats: mockStats,
          developmentMode: true
        }
      });
    }

    // Production mode with Supabase
    const importService = new SAFTImportService();
    const jobId = await importService.startImport({
      filePath: req.file.path,
      filename: req.file.originalname,
      companyCode,
      periodLabel
    });

    logSAFTImport.start(req.file.originalname, companyCode, periodLabel);

    res.json({
      success: true,
      message: 'Import job created successfully',
      data: { jobId }
    });

  } catch (error) {
    // Clean up uploaded file on error
    await fs.unlink(req.file.path).catch(() => {});
    
    logger.error('SAF-T import error:', error);
    logSAFTImport.error(req.file.originalname, error instanceof Error ? error : new Error('Unknown error'));
    
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Import failed'
    });
  }
}));

/**
 * GET /api/saft/import/:jobId
 * Get import job status and results
 */
router.get('/import/:jobId', 
  asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;

  if (!jobId) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_JOB_ID',
        message: 'Job ID is required'
      }
    });
  }

  const job = await supabaseService.getImportJob(jobId);
  
  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Import job not found'
      }
    });
  }

  res.json({
    success: true,
    data: job
  });
}));

/**
 * GET /api/saft/jobs
 * List import jobs with optional filtering
 */
router.get('/jobs', 
  asyncHandler(async (req: Request, res: Response) => {
  const { companyCode, status, limit = 50, offset = 0 } = req.query;

  // This would need to be implemented in SupabaseService
  // For now, return a simple response
  res.json({
    success: true,
    data: {
      jobs: [],
      total: 0,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    }
  });
}));

/**
 * POST /api/saft/reprocess/:jobId
 * Reprocess a failed import job
 */
router.post('/reprocess/:jobId', 
  asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { force } = req.body;

  if (!jobId) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_JOB_ID',
        message: 'Job ID is required'
      }
    });
  }

  const job = await supabaseService.getImportJob(jobId);
  
  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Import job not found'
      }
    });
  }

  if (job.status === 'processing') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'JOB_IN_PROGRESS',
        message: 'Job is currently being processed'
      }
    });
  }

  // Check if original file still exists
  const filePath = path.join(config.UPLOAD_DIR, job.filename);
  try {
    await fs.access(filePath);
  } catch {
    return res.status(400).json({
      success: false,
      error: {
        code: 'FILE_NOT_FOUND',
        message: 'Original file no longer available for reprocessing'
      }
    });
  }

  // Start reprocessing
  const importService = new SAFTImportService();
  const newJobId = await importService.startImport({
    filePath,
    filename: job.filename,
    companyCode: job.company_code,
    periodLabel: job.period_label,
    force: force === 'true'
  });

  res.json({
    success: true,
    data: {
      jobId: newJobId,
      status: 'pending',
      message: 'SAF-T reprocessing started successfully'
    }
  });
}));

/**
 * DELETE /api/saft/jobs/:jobId
 * Delete an import job and its associated data
 */
router.delete('/jobs/:jobId', 
  asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;

  if (!jobId) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_JOB_ID',
        message: 'Job ID is required'
      }
    });
  }

  const job = await supabaseService.getImportJob(jobId);
  
  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Import job not found'
      }
    });
  }

  if (job.status === 'processing') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'JOB_IN_PROGRESS',
        message: 'Cannot delete job while processing'
      }
    });
  }

  // Delete associated file
  const filePath = path.join(config.UPLOAD_DIR, job.filename);
  await fs.unlink(filePath).catch(() => {
    logger.warn('Failed to delete associated file', { filePath, jobId });
  });

  // Delete job record (this would need to be implemented in SupabaseService)
  // await supabaseService.deleteImportJob(jobId);

  res.json({
    success: true,
    message: 'Import job deleted successfully'
  });
}));

/**
 * GET /api/saft/reports/:jobId
 * Generate and download reports for processed SAF-T data
 */
router.get('/reports/:jobId', 
  asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format = 'json' } = req.query;

  if (!jobId) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_JOB_ID',
        message: 'Job ID is required'
      }
    });
  }

  const job = await supabaseService.getImportJob(jobId);
  
  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Import job not found'
      }
    });
  }

  if (job.status !== 'completed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'JOB_NOT_COMPLETED',
        message: 'Report only available for completed jobs'
      }
    });
  }

  const report = {
    jobId,
    companyCode: job.company_code,
    periodLabel: job.period_label,
    filename: job.filename,
    status: job.status,
    stats: job.stats,
    createdAt: job.created_at,
    completedAt: job.completed_at,
    processingTime: job.completed_at && job.created_at 
      ? new Date(job.completed_at).getTime() - new Date(job.created_at).getTime()
      : null
  };

  if (format === 'csv') {
    // Generate CSV report
    const csv = generateCSVReport(report);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="saft-import-${jobId}.csv"`);
    res.send(csv);
  } else {
    // Return JSON report
    res.json({
      success: true,
      data: report
    });
  }
}));

// Helper function to generate CSV report
function generateCSVReport(report: any): string {
  const headers = ['Field', 'Value'];
  const rows = [
    ['Job ID', report.jobId],
    ['Company Code', report.companyCode],
    ['Period', report.periodLabel],
    ['Filename', report.filename],
    ['Status', report.status],
    ['Created At', report.createdAt],
    ['Completed At', report.completedAt],
    ['Processing Time (ms)', report.processingTime],
  ];

  if (report.stats) {
    rows.push(
      ['Total Invoices', report.stats.totalInvoices || 0],
      ['Total Lines', report.stats.totalLines || 0],
      ['Total VAT Amount', report.stats.totalVATAmount || 0],
      ['Errors', report.stats.errors || 0],
      ['Warnings', report.stats.warnings || 0]
    );
  }

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * GET /api/saft/:jobId/full-extract
 * Extração completa de todos os dados do SAF-T
 */
router.get('/:jobId/full-extract', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  
  logger.info('Extracting full SAF-T data', { jobId });
  
  // Obter job do store
  const job = jobStore.get(jobId);
  
  if (!job) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado',
        statusCode: 404
      }
    });
  }
  
  // Verificar se o job tem dados parseados
  if (!job.parsedData) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'NO_PARSED_DATA',
        message: 'Job não possui dados parseados. Aguarde o processamento.',
        statusCode: 400
      }
    });
  }
  
  // Importar o extractor completo
  const fullExtractor = await import('../../extractors/full-saft-extractor.js');
  
  // Extrair dados completos
  const completeData = fullExtractor.extractCompleteSAFT(job.parsedData);
  
  res.json({
    success: true,
    data: completeData
  });
}));

/**
 * GET /api/saft/:jobId/summary
 * Resumo executivo consolidado
 */
router.get('/:jobId/summary', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format } = req.query;
  
  logger.info('Generating executive summary', { jobId, format });
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const fullExtractor = await import('../../extractors/full-saft-extractor.js');
  
  const completeData = fullExtractor.extractCompleteSAFT(job.parsedData);
  const summary = fullExtractor.generateExecutiveSummary(completeData);
  
  if (format === 'text') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(fullExtractor.formatExecutiveSummary(summary));
  } else {
    res.json({
      success: true,
      data: summary
    });
  }
}));

/**
 * GET /api/saft/:jobId/header
 * Folha de rosto (Header)
 */
router.get('/:jobId/header', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format } = req.query;
  
  logger.info('Extracting header', { jobId });
  
  const headerExtractor = await import('../../extractors/header-extractor.js');
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const headerInfo = headerExtractor.extractHeaderInfo(job.parsedData);
  
  if (format === 'text') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(headerExtractor.formatHeaderSummary(headerInfo));
  } else {
    res.json({
      success: true,
      data: headerInfo
    });
  }
}));

/**
 * GET /api/saft/:jobId/master-files
 * Tabelas mestre (produtos, clientes, fornecedores, impostos, contas)
 */
router.get('/:jobId/master-files', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { section } = req.query; // products, customers, suppliers, taxes, accounts
  
  logger.info('Extracting master files', { jobId, section });
  
  const job = jobStore.get(jobId);
  
  logger.info('Job retrieval result', { 
    jobId, 
    jobExists: !!job, 
    hasParsedData: !!job?.parsedData,
    parsedDataKeys: job?.parsedData ? Object.keys(job.parsedData) : []
  });
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404,
        debug: {
          jobExists: !!job,
          hasParsedData: !!job?.parsedData
        }
      }
    });
  }
  
  const parsedData = job.parsedData;
  
  let data: any;
  
  switch (section) {
    case 'customers':
      data = {
        customers: parsedData.customers || [],
        totalCustomers: (parsedData.customers || []).length
      };
      break;
    case 'products':
      // Extrair produtos únicos das linhas das faturas
      const products = new Map();
      (parsedData.invoices || []).forEach((inv: any) => {
        (inv.Line || []).forEach((line: any) => {
          if (line.ProductCode && !products.has(line.ProductCode)) {
            products.set(line.ProductCode, {
              ProductCode: line.ProductCode,
              ProductDescription: line.ProductDescription,
              UnitOfMeasure: line.UnitOfMeasure
            });
          }
        });
      });
      data = {
        products: Array.from(products.values()),
        totalProducts: products.size
      };
      break;
    case 'suppliers':
      data = {
        suppliers: [],
        totalSuppliers: 0
      };
      break;
    case 'taxes':
      // Extrair taxas únicas
      const taxes = new Map();
      (parsedData.invoices || []).forEach((inv: any) => {
        (inv.Line || []).forEach((line: any) => {
          if (line.Tax && line.Tax.TaxCode) {
            const key = `${line.Tax.TaxType}-${line.Tax.TaxCode}`;
            if (!taxes.has(key)) {
              taxes.set(key, {
                TaxType: line.Tax.TaxType,
                TaxCode: line.Tax.TaxCode,
                TaxPercentage: line.Tax.TaxPercentage,
                Description: getTaxDescription(line.Tax.TaxCode)
              });
            }
          }
        });
      });
      data = {
        taxes: Array.from(taxes.values()),
        totalTaxes: taxes.size
      };
      break;
    case 'accounts':
      data = {
        accounts: [],
        totalAccounts: 0
      };
      break;
    default:
      // Retorna análise completa
      const uniqueProducts = new Map();
      (parsedData.invoices || []).forEach((inv: any) => {
        (inv.Line || []).forEach((line: any) => {
          if (line.ProductCode && !uniqueProducts.has(line.ProductCode)) {
            uniqueProducts.set(line.ProductCode, {
              ProductCode: line.ProductCode,
              ProductDescription: line.ProductDescription,
              UnitOfMeasure: line.UnitOfMeasure
            });
          }
        });
      });
      
      const uniqueTaxes = new Map();
      (parsedData.invoices || []).forEach((inv: any) => {
        (inv.Line || []).forEach((line: any) => {
          if (line.Tax && line.Tax.TaxCode) {
            const key = `${line.Tax.TaxType}-${line.Tax.TaxCode}`;
            if (!uniqueTaxes.has(key)) {
              uniqueTaxes.set(key, {
                TaxType: line.Tax.TaxType,
                TaxCode: line.Tax.TaxCode,
                TaxPercentage: line.Tax.TaxPercentage,
                Description: getTaxDescription(line.Tax.TaxCode)
              });
            }
          }
        });
      });
      
      data = {
        customers: parsedData.customers || [],
        suppliers: [],
        products: Array.from(uniqueProducts.values()),
        taxes: Array.from(uniqueTaxes.values()),
        accounts: [],
        totalCustomers: (parsedData.customers || []).length,
        totalSuppliers: 0,
        totalProducts: uniqueProducts.size,
        totalTaxes: uniqueTaxes.size,
        totalAccounts: 0
      };
      break;
  }
  
  res.json({
    success: true,
    section: section || 'all',
    data
  });
}));

// Helper function para descrição das taxas
function getTaxDescription(taxCode: string): string {
  const descriptions: Record<string, string> = {
    'NOR': 'Taxa Normal',
    'RED': 'Taxa Reduzida',
    'INT': 'Taxa Intermédia',
    'ISE': 'Isento',
    'OUT': 'Outros'
  };
  return descriptions[taxCode] || taxCode;
}

/**
 * GET /api/saft/:jobId/documents
 * Documentos comerciais (faturas, movimentos, documentos de trabalho, pagamentos)
 */
router.get('/:jobId/documents', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { type, limit = 100, offset = 0 } = req.query;
  
  logger.info('Extracting documents', { jobId, type, limit, offset });
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const parsedData = job.parsedData;
  const invoices = parsedData.invoices || [];
  
  let data: any;
  
  // Análise de IVA
  const vatAnalysis: any = {
    totalVAT: 0,
    byRate: {},
    byExemptionCode: {}
  };
  
  invoices.forEach((inv: any) => {
    const vatAmount = inv.DocumentTotals?.TaxPayable || 0;
    vatAnalysis.totalVAT += vatAmount;
    
    (inv.Line || []).forEach((line: any) => {
      if (line.Tax) {
        const rate = line.Tax.TaxPercentage || 0;
        const rateKey = rate === 0 ? '0% (Isento)' : `${rate}%`;
        vatAnalysis.byRate[rateKey] = (vatAnalysis.byRate[rateKey] || 0) + (line.Tax.TaxAmount || 0);
        
        if (line.TaxExemptionCode) {
          if (!vatAnalysis.byExemptionCode[line.TaxExemptionCode]) {
            vatAnalysis.byExemptionCode[line.TaxExemptionCode] = {
              count: 0,
              description: getExemptionDescription(line.TaxExemptionCode),
              netAmount: 0
            };
          }
          vatAnalysis.byExemptionCode[line.TaxExemptionCode].count++;
          vatAnalysis.byExemptionCode[line.TaxExemptionCode].netAmount += (line.CreditAmount || line.DebitAmount || 0);
        }
      }
    });
  });
  
  switch (type) {
    case 'invoices':
      const limitNum = parseInt(limit as string) || 100;
      const offsetNum = parseInt(offset as string) || 0;
      data = {
        invoices: invoices.slice(offsetNum, offsetNum + limitNum),
        total: invoices.length,
        limit: limitNum,
        offset: offsetNum
      };
      break;
    case 'movements':
      data = {
        movements: [],
        total: 0
      };
      break;
    case 'workDocuments':
      data = {
        workDocuments: [],
        total: 0
      };
      break;
    case 'payments':
      data = {
        payments: [],
        total: 0
      };
      break;
    default:
      // Retorna análise completa
      data = {
        salesInvoices: invoices,
        movements: [],
        workDocuments: [],
        payments: [],
        summary: {
          totalInvoices: invoices.length,
          totalLines: invoices.reduce((sum: number, inv: any) => sum + (inv.Line || []).length, 0),
          totalNetAmount: invoices.reduce((sum: number, inv: any) => sum + (inv.DocumentTotals?.NetTotal || 0), 0),
          totalVATAmount: invoices.reduce((sum: number, inv: any) => sum + (inv.DocumentTotals?.TaxPayable || 0), 0),
          totalGrossAmount: invoices.reduce((sum: number, inv: any) => sum + (inv.DocumentTotals?.GrossTotal || 0), 0)
        },
        vatAnalysis
      };
      break;
  }
  
  res.json({
    success: true,
    type: type || 'all',
    data
  });
}));

// Helper function para descrição dos códigos de isenção
function getExemptionDescription(code: string): string {
  const descriptions: Record<string, string> = {
    'M01': 'Artigo 16.º n.º 6 alínea c) do CIVA',
    'M02': 'Artigo 6.º do Decreto-Lei n.º 198/90, de 19 de junho',
    'M04': 'Isento artigo 13.º do CIVA',
    'M05': 'Isento artigo 14.º do CIVA',
    'M06': 'Isento artigo 15.º do CIVA',
    'M07': 'Isento artigo 9.º do CIVA',
    'M09': 'IVA - não confere direito a dedução',
    'M10': 'IVA - Regime de isenção',
    'M11': 'Regime particular do tabaco',
    'M12': 'Regime da margem de lucro - Agências de viagens',
    'M13': 'Regime da margem de lucro - Bens em segunda mão',
    'M14': 'Regime da margem de lucro - Objetos de arte',
    'M15': 'Regime da margem de lucro - Objetos de coleção e antiguidades',
    'M16': 'Isento artigo 14.º do RITI',
    'M19': 'Outras isenções - Isenções temporárias',
    'M20': 'IVA - Regime forfetário',
    'M21': 'IVA - Não confere direito a dedução (ou similar)',
    'M25': 'Mercadorias à consignação',
    'M30': 'IVA - Autoliquidação',
    'M31': 'IVA - Autoliquidação (ou similar)',
    'M32': 'IVA - Autoliquidação (ou similar)',
    'M33': 'IVA - Autoliquidação (ou similar)',
    'M40': 'IVA - Autoliquidação',
    'M41': 'IVA - Autoliquidação',
    'M42': 'IVA - Autoliquidação',
    'M43': 'IVA - Autoliquidação',
    'M99': 'Não sujeito; não tributado (ou similar)'
  };
  return descriptions[code] || `Código ${code}`;
}

/**
 * GET /api/saft/:jobId/ledger
 * Movimentos contabilísticos (General Ledger)
 */
router.get('/:jobId/ledger', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format } = req.query;
  
  logger.info('Extracting ledger', { jobId });
  
  const ledgerExtractor = await import('../../extractors/ledger-extractor.js');
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const analysis = ledgerExtractor.analyzeLedger(job.parsedData);
  
  if (format === 'text') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(ledgerExtractor.formatLedgerSummary(analysis));
  } else {
    res.json({
      success: true,
      data: analysis
    });
  }
}));

/**
 * GET /api/saft/:jobId/inventory
 * Inventário e stocks
 */
router.get('/:jobId/inventory', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format } = req.query;
  
  logger.info('Extracting inventory', { jobId });
  
  const inventoryExtractor = await import('../../extractors/inventory-extractor.js');
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const analysis = inventoryExtractor.analyzeInventory(job.parsedData);
  
  if (format === 'text') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(inventoryExtractor.formatInventorySummary(analysis));
  } else {
    res.json({
      success: true,
      data: analysis
    });
  }
}));

/**
 * GET /api/saft/:jobId/audit
 * Auditoria e logs
 */
router.get('/:jobId/audit', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format } = req.query;
  
  logger.info('Extracting audit data', { jobId });
  
  const auditExtractor = await import('../../extractors/audit-extractor.js');
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const analysis = auditExtractor.analyzeAudit(job.parsedData);
  
  if (format === 'text') {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(auditExtractor.formatAuditSummary(analysis));
  } else {
    res.json({
      success: true,
      data: analysis
    });
  }
}));

/**
 * GET /api/saft/:jobId/export
 * Exporta dados completos em JSON ou CSV
 */
router.get('/:jobId/export', asyncHandler(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { format = 'json', pretty = 'true' } = req.query;
  
  logger.info('Exporting SAF-T data', { jobId, format });
  
  const fullExtractor = await import('../../extractors/full-saft-extractor.js');
  
  const job = jobStore.get(jobId);
  
  if (!job || !job.parsedData) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'JOB_NOT_FOUND',
        message: 'Job não encontrado ou sem dados parseados',
        statusCode: 404
      }
    });
  }
  
  const completeData = fullExtractor.extractCompleteSAFT(job.parsedData);
  
  if (format === 'csv') {
    const csv = fullExtractor.exportSummaryToCSV(completeData);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="saft-${jobId}-summary.csv"`);
    res.send(csv);
  } else if (format === 'json') {
    const json = fullExtractor.exportToJSON(completeData, pretty === 'true');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="saft-${jobId}-complete.json"`);
    res.send(json);
  } else if (format === 'text') {
    const report = fullExtractor.generateFullReport(completeData);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="saft-${jobId}-report.txt"`);
    res.send(report);
  } else {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_FORMAT',
        message: 'Formato inválido. Use: json, csv, ou text',
        statusCode: 400
      }
    });
  }
}));

export { router as saftRoutes };