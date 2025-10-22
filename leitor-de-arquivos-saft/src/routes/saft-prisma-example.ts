/**
 * EXEMPLO: Rotas SAF-T usando Prisma
 * 
 * Este arquivo mostra como migrar os endpoints existentes do jobStore
 * para usar Prisma + PostgreSQL.
 * 
 * Para usar:
 * 1. Configure Supabase e rode migrations
 * 2. Substitua o conteúdo de src/routes/saft.ts por este arquivo
 * 3. Remova o import do jobStore
 */

import { Router, Request, Response } from 'express';
import { promises as fs } from 'fs';
import multer from 'multer';
import { createHash } from 'crypto';
import path from 'path';
import { databaseSAFTService } from '../services/database-saft.service.js';
import getPrismaClient from '../config/prisma.js';
import { SAFTParser } from '../parsers/saft-parser.js';
import { logger } from '../utils/logger.js';

const router = Router();
const upload = multer({ dest: 'uploads/' });

/**
 * POST /api/saft/import
 * Upload e processamento de arquivo SAF-T usando Prisma
 */
router.post('/import', upload.single('file'), async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE',
          message: 'Nenhum arquivo enviado'
        }
      });
    }

    logger.info('📄 Processing SAF-T file with Prisma', {
      filename: req.file.originalname,
      size: req.file.size
    });

    // 1. Calcular hash do arquivo
    const fileContent = await fs.readFile(req.file.path);
    const fileHash = createHash('sha256').update(fileContent).digest('hex');

    // 2. Verificar se arquivo já foi processado (idempotência)
    const existingFile = await databaseSAFTService.checkFileExists(fileHash);
    if (existingFile) {
      await fs.unlink(req.file.path);
      return res.json({
        success: true,
        message: 'Arquivo já foi processado anteriormente',
        data: {
          jobId: existingFile.id,
          status: 'already_processed',
          originalProcessedAt: existingFile.processedAt
        }
      });
    }

    // 3. Extrair metadados do XML
    const xmlString = fileContent.toString();
    const nifMatch = xmlString.match(/<TaxRegistrationNumber>(\d+)<\/TaxRegistrationNumber>/);
    const companyNameMatch = xmlString.match(/<CompanyName>([^<]+)<\/CompanyName>/);
    const startDateMatch = xmlString.match(/<StartDate>(\d{4}-\d{2}-\d{2})<\/StartDate>/);
    const endDateMatch = xmlString.match(/<EndDate>(\d{4}-\d{2}-\d{2})<\/EndDate>/);

    if (!nifMatch || !startDateMatch || !endDateMatch) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_SAFT',
          message: 'Arquivo SAF-T inválido ou incompleto'
        }
      });
    }

    const taxNumber = nifMatch[1];
    const companyName = companyNameMatch ? companyNameMatch[1] : 'Desconhecido';
    const startDate = new Date(startDateMatch[1]);
    const endDate = new Date(endDateMatch[1]);
    const fiscalYear = startDate.getFullYear();
    const periodLabel = startDate.toISOString().substring(0, 7); // YYYY-MM

    // 4. Buscar ou criar empresa no banco
    const prisma = getPrismaClient();
    let company = await prisma.company.findUnique({
      where: { taxNumber }
    });

    if (!company) {
      // Criar empresa automaticamente
      company = await prisma.company.create({
        data: {
          code: taxNumber.substring(0, 4), // Usar primeiros 4 dígitos como código
          name: companyName,
          taxNumber,
          fiscalYear,
          isActive: true
        }
      });

      logger.info('✨ Nova empresa criada', {
        id: company.id,
        name: company.name
      });
    }

    // 5. Criar registro do arquivo SAF-T
    const saftFile = await databaseSAFTService.createSAFTFile({
      companyId: company.id,
      filename: path.basename(req.file.path),
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileHash,
      fiscalYear,
      periodLabel,
      startDate,
      endDate,
      uploadedBy: (req as any).user?.id // Se tiver auth
    });

    // 6. Parsear arquivo SAF-T
    const parser = new SAFTParser({
      validateStructure: true,
      extractCustomers: true,
      extractInvoices: true
    });

    const parseResult = await parser.parseFile(req.file.path);

    // 7. Salvar dados parseados no banco (em background ou aguardar)
    await databaseSAFTService.saveParsedData(saftFile.id, parseResult);

    // 8. Log de auditoria
    await databaseSAFTService.logAction({
      userId: (req as any).user?.id,
      action: 'UPLOAD_SAFT',
      entityType: 'SAFT_FILE',
      entityId: saftFile.id,
      details: {
        filename: req.file.originalname,
        companyId: company.id,
        periodLabel
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    // 9. Limpar arquivo temporário
    await fs.unlink(req.file.path);

    // 10. Retornar resposta
    const processingTime = (Date.now() - startTime) / 1000;

    return res.json({
      success: true,
      message: 'Arquivo SAF-T processado com sucesso',
      data: {
        jobId: saftFile.id,
        filename: req.file.originalname,
        companyId: company.id,
        companyCode: company.code,
        companyName: company.name,
        periodLabel,
        status: 'completed',
        stats: {
          totalInvoices: parseResult.stats.totalInvoices,
          totalLines: parseResult.stats.totalLines,
          totalVATAmount: parseResult.stats.totalVATAmount,
          processingTime,
          fileSize: req.file.size,
          fileHash,
          errors: parseResult.errors?.length || 0,
          warnings: parseResult.warnings?.length || 0
        }
      }
    });

  } catch (error) {
    logger.error('Error processing SAF-T file', error);

    // Limpar arquivo em caso de erro
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'PROCESSING_ERROR',
        message: error instanceof Error ? error.message : 'Erro ao processar arquivo'
      }
    });
  }
});

/**
 * GET /api/saft/jobs
 * Listar arquivos SAF-T processados
 */
router.get('/jobs', async (req: Request, res: Response) => {
  try {
    const { companyId, status, limit = 50, offset = 0 } = req.query;

    const files = await databaseSAFTService.listSAFTFiles({
      companyId: companyId as string,
      status: status as string,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });

    return res.json({
      success: true,
      data: files.map(file => ({
        jobId: file.id,
        filename: file.originalName,
        companyCode: file.company.code,
        companyName: file.company.name,
        periodLabel: file.periodLabel,
        status: file.status,
        createdAt: file.createdAt,
        completedAt: file.processedAt,
        stats: {
          totalInvoices: file.totalInvoices,
          totalLines: file.totalLines,
          totalVATAmount: file.totalVatAmount,
          errorsCount: file.errorsCount,
          warningsCount: file.warningsCount
        }
      }))
    });

  } catch (error) {
    logger.error('Error listing SAF-T files', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'LISTING_ERROR',
        message: 'Erro ao listar arquivos'
      }
    });
  }
});

/**
 * GET /api/saft/:jobId/master-files
 * Obter master files (clientes, produtos) do Prisma
 */
router.get('/:jobId/master-files', async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const { section } = req.query;

    const saftFile = await databaseSAFTService.getSAFTFile(jobId);
    if (!saftFile) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'Arquivo SAF-T não encontrado'
        }
      });
    }

    let data: any;

    switch (section) {
      case 'customers':
        const customers = await databaseSAFTService.getCustomers(jobId);
        data = {
          customers,
          totalCustomers: customers.length
        };
        break;

      case 'products':
        const products = await databaseSAFTService.getProducts(jobId);
        data = {
          products,
          totalProducts: products.length
        };
        break;

      default:
        // Retorna tudo
        const allCustomers = await databaseSAFTService.getCustomers(jobId);
        const allProducts = await databaseSAFTService.getProducts(jobId);

        data = {
          customers: allCustomers,
          products: allProducts,
          totalCustomers: allCustomers.length,
          totalProducts: allProducts.length
        };
        break;
    }

    return res.json({
      success: true,
      section: section || 'all',
      data
    });

  } catch (error) {
    logger.error('Error fetching master files', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Erro ao buscar dados'
      }
    });
  }
});

/**
 * GET /api/saft/:jobId/documents
 * Obter documentos (faturas) do Prisma
 */
router.get('/:jobId/documents', async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const { limit = 100, offset = 0 } = req.query;

    const invoices = await databaseSAFTService.getInvoices(jobId, {
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });

    // Calcular análise de IVA
    const vatAnalysis = {
      totalVAT: invoices.reduce((sum, inv) => sum + Number(inv.taxPayable), 0),
      byRate: {} as Record<string, number>,
      byExemptionCode: {} as Record<string, any>
    };

    invoices.forEach(invoice => {
      invoice.lines.forEach((line: any) => {
        const rate = Number(line.taxPercentage);
        const rateKey = rate === 0 ? '0% (Isento)' : `${rate}%`;
        vatAnalysis.byRate[rateKey] = (vatAnalysis.byRate[rateKey] || 0) + Number(line.taxAmount || 0);

        if (line.exemptionCode) {
          if (!vatAnalysis.byExemptionCode[line.exemptionCode]) {
            vatAnalysis.byExemptionCode[line.exemptionCode] = {
              count: 0,
              description: getExemptionDescription(line.exemptionCode),
              netAmount: 0
            };
          }
          vatAnalysis.byExemptionCode[line.exemptionCode].count++;
          vatAnalysis.byExemptionCode[line.exemptionCode].netAmount += 
            Number(line.creditAmount || line.debitAmount || 0);
        }
      });
    });

    return res.json({
      success: true,
      data: {
        salesInvoices: invoices,
        summary: {
          totalInvoices: invoices.length,
          totalLines: invoices.reduce((sum, inv) => sum + inv.lines.length, 0),
          totalNetAmount: invoices.reduce((sum, inv) => sum + Number(inv.netTotal), 0),
          totalVATAmount: invoices.reduce((sum, inv) => sum + Number(inv.taxPayable), 0),
          totalGrossAmount: invoices.reduce((sum, inv) => sum + Number(inv.grossTotal), 0)
        },
        vatAnalysis
      }
    });

  } catch (error) {
    logger.error('Error fetching documents', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: 'Erro ao buscar documentos'
      }
    });
  }
});

// Helper function
function getExemptionDescription(code: string): string {
  const descriptions: Record<string, string> = {
    'M01': 'Artigo 16.º n.º 6 alínea c) do CIVA',
    'M07': 'Isento artigo 9.º do CIVA',
    'M16': 'Isento artigo 14.º do RITI',
    // ... outros códigos
  };
  return descriptions[code] || `Código ${code}`;
}

export default router;

