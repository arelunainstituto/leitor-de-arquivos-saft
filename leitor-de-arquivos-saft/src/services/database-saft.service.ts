import { PrismaClient, SAFTFile, Invoice, Customer, Product } from '@prisma/client';
import getPrismaClient from '../config/prisma.js';
import { logger } from '../utils/logger.js';
import type { SAFTParseResult } from '../parsers/saft-parser.js';

export class DatabaseSAFTService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = getPrismaClient();
  }

  /**
   * Criar registro de arquivo SAF-T
   */
  async createSAFTFile(data: {
    companyId: string;
    filename: string;
    originalName: string;
    fileSize: number;
    fileHash: string;
    fiscalYear: number;
    periodLabel: string;
    startDate: Date;
    endDate: Date;
    uploadedBy?: string;
  }): Promise<SAFTFile> {
    try {
      const saftFile = await this.prisma.sAFTFile.create({
        data: {
          ...data,
          status: 'PROCESSING'
        }
      });

      logger.info('SAF-T file record created', { id: saftFile.id });
      return saftFile;
    } catch (error) {
      logger.error('Error creating SAF-T file record', error);
      throw error;
    }
  }

  /**
   * Verificar se arquivo já foi processado (idempotência)
   */
  async checkFileExists(fileHash: string): Promise<SAFTFile | null> {
    try {
      return await this.prisma.sAFTFile.findUnique({
        where: { fileHash }
      });
    } catch (error) {
      logger.error('Error checking file existence', error);
      return null;
    }
  }

  /**
   * Salvar dados parseados do SAF-T
   */
  async saveParsedData(
    saftFileId: string,
    parseResult: SAFTParseResult
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        // 1. Salvar customers
        if (parseResult.customers && parseResult.customers.length > 0) {
          const customersData = parseResult.customers.map(customer => ({
            saftFileId,
            customerId: customer.CustomerID,
            taxId: customer.CustomerTaxID,
            companyName: customer.CompanyName,
            email: customer.Email || null,
            phone: customer.Telephone || null,
            address: customer.BillingAddress?.AddressDetail || null,
            city: customer.BillingAddress?.City || null,
            postalCode: customer.BillingAddress?.PostalCode || null,
            country: customer.BillingAddress?.Country || null
          }));

          await tx.customer.createMany({
            data: customersData,
            skipDuplicates: true
          });

          logger.info(`Saved ${customersData.length} customers`);
        }

        // 2. Extrair e salvar produtos únicos das linhas das faturas
        const productsMap = new Map<string, any>();
        parseResult.invoices?.forEach(invoice => {
          invoice.Line?.forEach(line => {
            if (line.ProductCode && !productsMap.has(line.ProductCode)) {
              productsMap.set(line.ProductCode, {
                saftFileId,
                productCode: line.ProductCode,
                description: line.ProductDescription,
                productType: 'S', // Assumir serviço por padrão
                unitOfMeasure: line.UnitOfMeasure || null
              });
            }
          });
        });

        if (productsMap.size > 0) {
          await tx.product.createMany({
            data: Array.from(productsMap.values()),
            skipDuplicates: true
          });

          logger.info(`Saved ${productsMap.size} products`);
        }

        // 3. Salvar invoices (será implementado em batch)
        if (parseResult.invoices && parseResult.invoices.length > 0) {
          logger.info(`Processing ${parseResult.invoices.length} invoices...`);
          
          // Processar em lotes de 100
          const batchSize = 100;
          for (let i = 0; i < parseResult.invoices.length; i += batchSize) {
            const batch = parseResult.invoices.slice(i, i + batchSize);
            
            for (const invoice of batch) {
              // Buscar customer
              const customer = await tx.customer.findFirst({
                where: {
                  saftFileId,
                  customerId: invoice.CustomerID
                }
              });

              if (!customer) {
                logger.warn(`Customer not found for invoice: ${invoice.InvoiceNo}`);
                continue;
              }

              // Criar invoice
              const createdInvoice = await tx.invoice.create({
                data: {
                  saftFileId,
                  customerId: customer.id,
                  invoiceNo: invoice.InvoiceNo,
                  atcud: invoice.ATCUD || null,
                  invoiceType: invoice.InvoiceType,
                  invoiceDate: new Date(invoice.InvoiceDate),
                  systemEntryDate: new Date(invoice.SystemEntryDate),
                  taxPayable: invoice.DocumentTotals.TaxPayable,
                  netTotal: invoice.DocumentTotals.NetTotal,
                  grossTotal: invoice.DocumentTotals.GrossTotal,
                  hash: invoice.Hash,
                  hashControl: invoice.HashControl,
                  status: invoice.DocumentStatus?.InvoiceStatus || 'N'
                }
              });

              // Criar invoice lines
              if (invoice.Line && invoice.Line.length > 0) {
                const linesData = invoice.Line.map(line => {
                  // Buscar produto (opcional)
                  const productCode = line.ProductCode || null;

                  return {
                    invoiceId: createdInvoice.id,
                    productId: null, // Será preenchido depois se necessário
                    lineNumber: line.LineNumber,
                    description: line.ProductDescription,
                    quantity: line.Quantity,
                    unitPrice: line.UnitPrice,
                    creditAmount: line.CreditAmount || null,
                    debitAmount: line.DebitAmount || null,
                    taxType: line.Tax?.TaxType || 'IVA',
                    taxCode: line.Tax?.TaxCode || 'NOR',
                    taxPercentage: line.Tax?.TaxPercentage || 0,
                    taxAmount: line.Tax?.TaxAmount || null,
                    exemptionCode: line.TaxExemptionCode || null
                  };
                });

                await tx.invoiceLine.createMany({
                  data: linesData
                });
              }
            }

            logger.info(`Processed batch ${i / batchSize + 1} of ${Math.ceil(parseResult.invoices.length / batchSize)}`);
          }
        }

        // 4. Atualizar SAFTFile com estatísticas
        await tx.sAFTFile.update({
          where: { id: saftFileId },
          data: {
            status: 'COMPLETED',
            totalInvoices: parseResult.stats.totalInvoices,
            totalLines: parseResult.stats.totalLines,
            totalVatAmount: parseResult.stats.totalVATAmount,
            totalNetAmount: parseResult.invoices?.reduce((sum, inv) => 
              sum + (inv.DocumentTotals?.NetTotal || 0), 0) || 0,
            totalGrossAmount: parseResult.invoices?.reduce((sum, inv) => 
              sum + (inv.DocumentTotals?.GrossTotal || 0), 0) || 0,
            validationScore: parseResult.validation?.score || 0,
            errorsCount: parseResult.errors?.length || 0,
            warningsCount: parseResult.warnings?.length || 0,
            processingTime: parseResult.stats.processingTime,
            processedAt: new Date()
          }
        });

        logger.info('SAF-T data saved successfully', { saftFileId });
      });
    } catch (error) {
      logger.error('Error saving parsed data', error);
      
      // Marcar arquivo como FAILED
      await this.prisma.sAFTFile.update({
        where: { id: saftFileId },
        data: {
          status: 'FAILED',
          errorsCount: 1
        }
      });

      throw error;
    }
  }

  /**
   * Obter arquivo SAF-T por ID
   */
  async getSAFTFile(id: string): Promise<SAFTFile | null> {
    try {
      return await this.prisma.sAFTFile.findUnique({
        where: { id },
        include: {
          company: true
        }
      });
    } catch (error) {
      logger.error('Error fetching SAF-T file', error);
      return null;
    }
  }

  /**
   * Listar arquivos SAF-T
   */
  async listSAFTFiles(filters?: {
    companyId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<SAFTFile[]> {
    try {
      return await this.prisma.sAFTFile.findMany({
        where: {
          companyId: filters?.companyId,
          status: filters?.status as any
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: filters?.limit || 50,
        skip: filters?.offset || 0,
        include: {
          company: true
        }
      });
    } catch (error) {
      logger.error('Error listing SAF-T files', error);
      return [];
    }
  }

  /**
   * Obter invoices de um arquivo SAF-T
   */
  async getInvoices(saftFileId: string, options?: {
    limit?: number;
    offset?: number;
  }): Promise<Invoice[]> {
    try {
      return await this.prisma.invoice.findMany({
        where: { saftFileId },
        include: {
          customer: true,
          lines: {
            include: {
              product: true
            }
          }
        },
        orderBy: {
          invoiceDate: 'desc'
        },
        take: options?.limit || 100,
        skip: options?.offset || 0
      });
    } catch (error) {
      logger.error('Error fetching invoices', error);
      return [];
    }
  }

  /**
   * Obter customers de um arquivo SAF-T
   */
  async getCustomers(saftFileId: string): Promise<Customer[]> {
    try {
      return await this.prisma.customer.findMany({
        where: { saftFileId },
        orderBy: {
          companyName: 'asc'
        }
      });
    } catch (error) {
      logger.error('Error fetching customers', error);
      return [];
    }
  }

  /**
   * Obter products de um arquivo SAF-T
   */
  async getProducts(saftFileId: string): Promise<Product[]> {
    try {
      return await this.prisma.product.findMany({
        where: { saftFileId },
        orderBy: {
          productCode: 'asc'
        }
      });
    } catch (error) {
      logger.error('Error fetching products', error);
      return [];
    }
  }

  /**
   * Registrar log de auditoria
   */
  async logAction(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    details?: any;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data
      });
    } catch (error) {
      logger.error('Error logging action', error);
    }
  }
}

// Export singleton
export const databaseSAFTService = new DatabaseSAFTService();

