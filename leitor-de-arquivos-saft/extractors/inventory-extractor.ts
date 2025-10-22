/**
 * 📦 EXTRACTOR: INVENTÁRIO E STOCKS
 * 
 * Extrai movimentos de inventário, stocks e valorizações
 */

export interface PhysicalStock {
  // Identificação
  productCode: string;
  productDescription: string;
  productCategory?: string;
  
  // Armazém
  warehouseID?: string;
  locationID?: string;
  
  // Stock
  closingStockQuantity: number;
  unitOfMeasure: string;
  
  // Valorização
  closingStockValue: number;
  openingStockValue?: number;
  
  // Método de Valorização
  stockAccountingMethod?: string; // FIFO, LIFO, WAC (Weighted Average Cost), STD (Standard Cost)
}

export interface StockMovement {
  // Identificação
  productCode: string;
  productDescription: string;
  
  // Movimento
  movementDate: string;
  movementType: string; // E - Entrada | S - Saída | R - Regularização | T - Transferência
  quantity: number;
  unitOfMeasure: string;
  
  // Valorização
  unitCost?: number;
  totalValue?: number;
  
  // Referências
  documentNumber?: string;
  documentType?: string;
  customerID?: string;
  supplierID?: string;
  
  // Localização
  warehouseID?: string;
  locationID?: string;
  
  // Detalhes
  description?: string;
  sourceID?: string;
  systemEntryDate?: string;
}

export interface InventoryAnalysis {
  physicalStock: {
    total: number;
    totalValue: number;
    byWarehouse: Record<string, { quantity: number; value: number }>;
    byCategory: Record<string, { quantity: number; value: number }>;
    topProducts: Array<{
      productCode: string;
      description: string;
      quantity: number;
      value: number;
      unitValue: number;
    }>;
    zeroStock: number;
    negativeStock: number;
  };
  
  movements: {
    total: number;
    byType: Record<string, number>;
    byMonth: Record<string, number>;
    totalValue: number;
    dateRange: { start: string; end: string };
  };
  
  turnover: {
    averageStockValue: number;
    turnoverRatio?: number; // Rotação de stock
    daysOfStock?: number; // Dias de stock
  };
}

/**
 * Extrai stocks físicos
 */
export function extractPhysicalStock(data: any): PhysicalStock[] {
  const physicalStock = data.MasterFiles?.PhysicalStock || [];
  if (!Array.isArray(physicalStock)) {
    if (physicalStock.ProductCode) {
      return [extractSingleStock(physicalStock)];
    }
    return [];
  }
  
  return physicalStock.map(extractSingleStock);
}

function extractSingleStock(stock: any): PhysicalStock {
  return {
    productCode: stock.ProductCode || '',
    productDescription: stock.ProductDescription || '',
    productCategory: stock.ProductCategory,
    warehouseID: stock.WarehouseID,
    locationID: stock.LocationID,
    closingStockQuantity: parseFloat(stock.ClosingStockQuantity || '0'),
    unitOfMeasure: stock.UnitOfMeasure || '',
    closingStockValue: parseFloat(stock.ClosingStockValue || '0'),
    openingStockValue: stock.OpeningStockValue ? parseFloat(stock.OpeningStockValue) : undefined,
    stockAccountingMethod: stock.StockAccountingMethod
  };
}

/**
 * Extrai movimentos de stocks
 */
export function extractStockMovements(data: any): StockMovement[] {
  const movements = data.SourceDocuments?.MovementOfGoods?.StockMovement || [];
  if (!Array.isArray(movements)) {
    if (movements.DocumentNumber) {
      return extractMovementLines(movements);
    }
    return [];
  }
  
  const allMovements: StockMovement[] = [];
  
  movements.forEach((mov: any) => {
    const lines = extractMovementLines(mov);
    allMovements.push(...lines);
  });
  
  return allMovements;
}

function extractMovementLines(movement: any): StockMovement[] {
  const lines = movement.Line || [];
  const lineList = Array.isArray(lines) ? lines : [lines];
  
  const movementDate = movement.MovementDate || '';
  const movementType = getMovementType(movement.MovementType);
  const documentNumber = movement.DocumentNumber;
  const sourceID = movement.SourceID;
  const systemEntryDate = movement.SystemEntryDate;
  const customerID = movement.CustomerID;
  const supplierID = movement.SupplierID;
  
  return lineList.map((line: any) => ({
    productCode: line.ProductCode || '',
    productDescription: line.ProductDescription || '',
    movementDate,
    movementType,
    quantity: parseFloat(line.Quantity || '0'),
    unitOfMeasure: line.UnitOfMeasure || '',
    unitCost: line.UnitPrice ? parseFloat(line.UnitPrice) : undefined,
    totalValue: line.CreditAmount ? parseFloat(line.CreditAmount) : (line.DebitAmount ? parseFloat(line.DebitAmount) : undefined),
    documentNumber,
    documentType: movement.MovementType,
    customerID,
    supplierID,
    warehouseID: movement.ShipFrom?.WarehouseID || movement.ShipTo?.WarehouseID,
    locationID: movement.ShipFrom?.LocationID || movement.ShipTo?.LocationID,
    description: line.Description,
    sourceID,
    systemEntryDate
  }));
}

function getMovementType(docType: string): string {
  // GT - Guia de Transporte (Saída)
  // GR - Guia de Remessa (Saída)
  // GD - Guia de Devolução (Entrada)
  // GC - Guia de Consignação (Transferência)
  const typeMap: Record<string, string> = {
    'GD': 'E', // Entrada (devolução)
    'GT': 'S', // Saída
    'GR': 'S', // Saída
    'GC': 'T'  // Transferência
  };
  return typeMap[docType] || 'S';
}

/**
 * Análise completa de inventário
 */
export function analyzeInventory(data: any): InventoryAnalysis {
  const physicalStocks = extractPhysicalStock(data);
  const movements = extractStockMovements(data);
  
  // Análise de Stock Físico
  let totalQuantity = 0;
  let totalValue = 0;
  let zeroStock = 0;
  let negativeStock = 0;
  
  const byWarehouse: Record<string, { quantity: number; value: number }> = {};
  const byCategory: Record<string, { quantity: number; value: number }> = {};
  
  physicalStocks.forEach(stock => {
    totalQuantity += stock.closingStockQuantity;
    totalValue += stock.closingStockValue;
    
    if (stock.closingStockQuantity === 0) zeroStock++;
    if (stock.closingStockQuantity < 0) negativeStock++;
    
    // Por armazém
    if (stock.warehouseID) {
      if (!byWarehouse[stock.warehouseID]) {
        byWarehouse[stock.warehouseID] = { quantity: 0, value: 0 };
      }
      byWarehouse[stock.warehouseID].quantity += stock.closingStockQuantity;
      byWarehouse[stock.warehouseID].value += stock.closingStockValue;
    }
    
    // Por categoria
    if (stock.productCategory) {
      if (!byCategory[stock.productCategory]) {
        byCategory[stock.productCategory] = { quantity: 0, value: 0 };
      }
      byCategory[stock.productCategory].quantity += stock.closingStockQuantity;
      byCategory[stock.productCategory].value += stock.closingStockValue;
    }
  });
  
  // Top produtos por valor
  const topProducts = physicalStocks
    .map(stock => ({
      productCode: stock.productCode,
      description: stock.productDescription,
      quantity: stock.closingStockQuantity,
      value: stock.closingStockValue,
      unitValue: stock.closingStockQuantity > 0 ? stock.closingStockValue / stock.closingStockQuantity : 0
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 20);
  
  // Análise de Movimentos
  const movementsByType: Record<string, number> = {};
  const movementsByMonth: Record<string, number> = {};
  let movementTotalValue = 0;
  let minDate = '';
  let maxDate = '';
  
  movements.forEach(mov => {
    movementsByType[mov.movementType] = (movementsByType[mov.movementType] || 0) + 1;
    
    const month = mov.movementDate.substring(0, 7); // YYYY-MM
    movementsByMonth[month] = (movementsByMonth[month] || 0) + 1;
    
    movementTotalValue += mov.totalValue || 0;
    
    if (!minDate || mov.movementDate < minDate) minDate = mov.movementDate;
    if (!maxDate || mov.movementDate > maxDate) maxDate = mov.movementDate;
  });
  
  // Cálculo de Rotação de Stock
  const averageStockValue = totalValue;
  // Nota: Para calcular turnover ratio preciso do COGS (Cost of Goods Sold)
  // que normalmente vem da contabilidade ou das vendas
  
  return {
    physicalStock: {
      total: physicalStocks.length,
      totalValue,
      byWarehouse,
      byCategory,
      topProducts,
      zeroStock,
      negativeStock
    },
    
    movements: {
      total: movements.length,
      byType: movementsByType,
      byMonth: movementsByMonth,
      totalValue: movementTotalValue,
      dateRange: { start: minDate, end: maxDate }
    },
    
    turnover: {
      averageStockValue
      // turnoverRatio e daysOfStock requerem dados adicionais das vendas
    }
  };
}

/**
 * Formata análise para apresentação
 */
export function formatInventorySummary(analysis: InventoryAnalysis): string {
  return `
📦 INVENTÁRIO E STOCKS

📊 STOCK FÍSICO
   Total de Produtos: ${analysis.physicalStock.total}
   Valor Total: €${analysis.physicalStock.totalValue.toFixed(2)}
   Produtos sem Stock: ${analysis.physicalStock.zeroStock}
   Produtos com Stock Negativo: ${analysis.physicalStock.negativeStock}

🏢 POR ARMAZÉM
${Object.entries(analysis.physicalStock.byWarehouse).map(([wh, stats]) => 
  `   ${wh}: ${stats.quantity.toFixed(0)} unidades | €${stats.value.toFixed(2)}`
).join('\n') || '   N/A'}

🏆 TOP 5 PRODUTOS POR VALOR
${analysis.physicalStock.topProducts.slice(0, 5).map((p, i) => 
  `   ${i + 1}. ${p.productCode}: ${p.description.substring(0, 40)}
      Quantidade: ${p.quantity.toFixed(0)} ${p.unitValue > 0 ? `| Valor Unitário: €${p.unitValue.toFixed(2)}` : ''}
      Valor Total: €${p.value.toFixed(2)}`
).join('\n')}

📈 MOVIMENTOS
   Total de Movimentos: ${analysis.movements.total}
   ${analysis.movements.dateRange.start ? `Período: ${analysis.movements.dateRange.start} a ${analysis.movements.dateRange.end}` : 'Sem movimentos'}
   Valor Total Movimentado: €${analysis.movements.totalValue.toFixed(2)}

   Por Tipo:
${Object.entries(analysis.movements.byType).map(([type, count]) => {
  const typeName = type === 'E' ? 'Entradas' : type === 'S' ? 'Saídas' : type === 'T' ? 'Transferências' : 'Regularizações';
  return `   ${typeName}: ${count}`;
}).join('\n') || '   N/A'}
`.trim();
}

export default {
  extractPhysicalStock,
  extractStockMovements,
  analyzeInventory,
  formatInventorySummary
};


