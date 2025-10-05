import { Router } from 'express';
import type { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error-handler.js';
import { supabaseService } from '../services/supabase.js';
import { COMPANY_MAPPINGS } from '../config/environment.js';

const router = Router();

/**
 * GET /api/vat/returns/:companyCode/:periodLabel
 * Get VAT return for specific company and period
 */
router.get('/returns/:companyCode/:periodLabel', asyncHandler(async (req: Request, res: Response) => {
  const { companyCode, periodLabel } = req.params;

  // Validate company code
  if (!companyCode || !COMPANY_MAPPINGS[companyCode as keyof typeof COMPANY_MAPPINGS]) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_COMPANY',
        message: `Invalid company code: ${companyCode}`
      }
    });
  }

  // Get company
  const company = await supabaseService.getCompanyByCode(companyCode);
  if (!company || !company.id) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'COMPANY_NOT_FOUND',
        message: `Company not found: ${companyCode}`
      }
    });
  }

  // Get VAT return
  if (!periodLabel) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_PERIOD',
        message: 'Period label is required'
      }
    });
  }

  const vatReturn = await supabaseService.getVATReturnByPeriod(company.id, periodLabel);
  
  if (!vatReturn) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'VAT_RETURN_NOT_FOUND',
        message: `VAT return not found for ${companyCode} - ${periodLabel}`
      }
    });
  }

  res.json({
    success: true,
    data: {
      companyCode,
      companyName: COMPANY_MAPPINGS[companyCode as keyof typeof COMPANY_MAPPINGS].name,
      periodLabel,
      vatReturn
    }
  });
}));

/**
 * GET /api/vat/summary/:companyCode/:year
 * Get annual VAT summary for a company
 */
router.get('/summary/:companyCode/:year', asyncHandler(async (req: Request, res: Response) => {
  const { companyCode, year } = req.params;
  
  if (!year) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_YEAR',
        message: 'Year parameter is required'
      }
    });
  }
  
  const yearNum = parseInt(year);

  if (isNaN(yearNum) || yearNum < 2020 || yearNum > new Date().getFullYear()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_YEAR',
        message: 'Invalid year parameter'
      }
    });
  }

  // Validate company code
  if (!companyCode || !COMPANY_MAPPINGS[companyCode as keyof typeof COMPANY_MAPPINGS]) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_COMPANY',
        message: `Invalid company code: ${companyCode}`
      }
    });
  }

  // Get company
  const company = await supabaseService.getCompanyByCode(companyCode);
  if (!company || !company.id) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'COMPANY_NOT_FOUND',
        message: `Company not found: ${companyCode}`
      }
    });
  }

  // Get annual summary
  const summary = await supabaseService.getCompanyVATSummary(company.id, yearNum);

  // Calculate totals
  const totals = summary.reduce((acc, period) => ({
    totalVATDue: acc.totalVATDue + (period.vat_due || 0),
    totalVATDeductible: acc.totalVATDeductible + (period.vat_deductible || 0),
    totalNetVAT: acc.totalNetVAT + (period.net_vat || 0)
  }), {
    totalVATDue: 0,
    totalVATDeductible: 0,
    totalNetVAT: 0
  });

  res.json({
    success: true,
    data: {
      companyCode,
      companyName: COMPANY_MAPPINGS[companyCode as keyof typeof COMPANY_MAPPINGS].name,
      year: yearNum,
      periods: summary,
      totals
    }
  });
}));

/**
 * GET /api/vat/consolidated/:year
 * Get consolidated VAT position for all companies
 */
router.get('/consolidated/:year', asyncHandler(async (req: Request, res: Response) => {
  const { year } = req.params;
  
  if (!year) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_YEAR',
        message: 'Year parameter is required'
      }
    });
  }
  
  const yearNum = parseInt(year);

  if (isNaN(yearNum) || yearNum < 2020 || yearNum > new Date().getFullYear()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_YEAR',
        message: 'Invalid year parameter'
      }
    });
  }

  const consolidatedData = [];
  let grandTotals = {
    totalVATDue: 0,
    totalVATDeductible: 0,
    totalNetVAT: 0
  };

  // Get data for each company
  for (const [code, companyInfo] of Object.entries(COMPANY_MAPPINGS)) {
    try {
      const company = await supabaseService.getCompanyByCode(code);
      if (!company || !company.id) continue;

      const summary = await supabaseService.getCompanyVATSummary(company.id, yearNum);
      
      const companyTotals = summary.reduce((acc, period) => ({
        totalVATDue: acc.totalVATDue + (period.vat_due || 0),
        totalVATDeductible: acc.totalVATDeductible + (period.vat_deductible || 0),
        totalNetVAT: acc.totalNetVAT + (period.net_vat || 0)
      }), {
        totalVATDue: 0,
        totalVATDeductible: 0,
        totalNetVAT: 0
      });

      consolidatedData.push({
        companyCode: code,
        companyName: companyInfo.name,
        healthProvider: companyInfo.health_provider,
        periods: summary,
        totals: companyTotals
      });

      // Add to grand totals
      grandTotals.totalVATDue += companyTotals.totalVATDue;
      grandTotals.totalVATDeductible += companyTotals.totalVATDeductible;
      grandTotals.totalNetVAT += companyTotals.totalNetVAT;

    } catch (error) {
      // Log error but continue with other companies
      console.error(`Failed to get data for company ${code}:`, error);
    }
  }

  res.json({
    success: true,
    data: {
      year: yearNum,
      companies: consolidatedData,
      grandTotals,
      generatedAt: new Date().toISOString()
    }
  });
}));

/**
 * GET /api/vat/rates
 * Get all available VAT rates
 */
router.get('/rates', asyncHandler(async (req: Request, res: Response) => {
  const vatRates = await supabaseService.getVATRates();

  res.json({
    success: true,
    data: vatRates
  });
}));

/**
 * GET /api/vat/companies
 * Get all companies with their VAT status
 */
router.get('/companies', asyncHandler(async (req: Request, res: Response) => {
  const companies = Object.entries(COMPANY_MAPPINGS).map(([code, info]) => ({
    code,
    name: info.name,
    vatNumber: info.vat_number,
    healthProvider: info.health_provider
  }));

  res.json({
    success: true,
    data: companies
  });
}));

/**
 * POST /api/vat/recompute/:companyCode/:periodLabel
 * Manually trigger VAT recomputation for a period
 */
router.post('/recompute/:companyCode/:periodLabel', asyncHandler(async (req: Request, res: Response) => {
  const { companyCode, periodLabel } = req.params;

  // Validate company code
  if (!companyCode || !COMPANY_MAPPINGS[companyCode as keyof typeof COMPANY_MAPPINGS]) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_COMPANY',
        message: `Invalid company code: ${companyCode}`
      }
    });
  }

  if (!periodLabel) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_PERIOD',
        message: 'Period label is required'
      }
    });
  }

  // Get company
  const company = await supabaseService.getCompanyByCode(companyCode);
  if (!company || !company.id) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'COMPANY_NOT_FOUND',
        message: `Company not found: ${companyCode}`
      }
    });
  }

  // Ensure VAT period exists
  const vatPeriod = await supabaseService.ensureVATPeriod(company.id, periodLabel);

  if (!vatPeriod.id) {
    return res.status(500).json({
      success: false,
      error: {
        code: 'VAT_PERIOD_ERROR',
        message: 'Failed to create or retrieve VAT period'
      }
    });
  }

  // Recompute VAT return
  const vatReturn = await supabaseService.computeVATReturn(company.id, vatPeriod.id);

  res.json({
    success: true,
    data: {
      companyCode,
      periodLabel,
      vatReturn,
      message: 'VAT return recomputed successfully'
    }
  });
}));

export { router as vatRoutes };