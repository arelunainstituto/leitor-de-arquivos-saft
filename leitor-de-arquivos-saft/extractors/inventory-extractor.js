/**
 * 📦 EXTRACTOR: INVENTÁRIO E STOCKS
 *
 * Extrai movimentos de inventário, stocks e valorizações
 */
/**
 * Extrai stocks físicos
 */
export function extractPhysicalStock(data) {
    const physicalStock = data.MasterFiles?.PhysicalStock || [];
    if (!Array.isArray(physicalStock)) {
        if (physicalStock.ProductCode) {
            return [extractSingleStock(physicalStock)];
        }
        return [];
    }
    return physicalStock.map(extractSingleStock);
}
function extractSingleStock(stock) {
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
export function extractStockMovements(data) {
    const movements = data.SourceDocuments?.MovementOfGoods?.StockMovement || [];
    if (!Array.isArray(movements)) {
        if (movements.DocumentNumber) {
            return extractMovementLines(movements);
        }
        return [];
    }
    const allMovements = [];
    movements.forEach((mov) => {
        const lines = extractMovementLines(mov);
        allMovements.push(...lines);
    });
    return allMovements;
}
function extractMovementLines(movement) {
    const lines = movement.Line || [];
    const lineList = Array.isArray(lines) ? lines : [lines];
    const movementDate = movement.MovementDate || '';
    const movementType = getMovementType(movement.MovementType);
    const documentNumber = movement.DocumentNumber;
    const sourceID = movement.SourceID;
    const systemEntryDate = movement.SystemEntryDate;
    const customerID = movement.CustomerID;
    const supplierID = movement.SupplierID;
    return lineList.map((line) => ({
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
function getMovementType(docType) {
    // GT - Guia de Transporte (Saída)
    // GR - Guia de Remessa (Saída)
    // GD - Guia de Devolução (Entrada)
    // GC - Guia de Consignação (Transferência)
    const typeMap = {
        'GD': 'E', // Entrada (devolução)
        'GT': 'S', // Saída
        'GR': 'S', // Saída
        'GC': 'T' // Transferência
    };
    return typeMap[docType] || 'S';
}
/**
 * Análise completa de inventário
 */
export function analyzeInventory(data) {
    const physicalStocks = extractPhysicalStock(data);
    const movements = extractStockMovements(data);
    // Análise de Stock Físico
    let totalQuantity = 0;
    let totalValue = 0;
    let zeroStock = 0;
    let negativeStock = 0;
    const byWarehouse = {};
    const byCategory = {};
    physicalStocks.forEach(stock => {
        totalQuantity += stock.closingStockQuantity;
        totalValue += stock.closingStockValue;
        if (stock.closingStockQuantity === 0)
            zeroStock++;
        if (stock.closingStockQuantity < 0)
            negativeStock++;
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
    const movementsByType = {};
    const movementsByMonth = {};
    let movementTotalValue = 0;
    let minDate = '';
    let maxDate = '';
    movements.forEach(mov => {
        movementsByType[mov.movementType] = (movementsByType[mov.movementType] || 0) + 1;
        const month = mov.movementDate.substring(0, 7); // YYYY-MM
        movementsByMonth[month] = (movementsByMonth[month] || 0) + 1;
        movementTotalValue += mov.totalValue || 0;
        if (!minDate || mov.movementDate < minDate)
            minDate = mov.movementDate;
        if (!maxDate || mov.movementDate > maxDate)
            maxDate = mov.movementDate;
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
export function formatInventorySummary(analysis) {
    return `
📦 INVENTÁRIO E STOCKS

📊 STOCK FÍSICO
   Total de Produtos: ${analysis.physicalStock.total}
   Valor Total: €${analysis.physicalStock.totalValue.toFixed(2)}
   Produtos sem Stock: ${analysis.physicalStock.zeroStock}
   Produtos com Stock Negativo: ${analysis.physicalStock.negativeStock}

🏢 POR ARMAZÉM
${Object.entries(analysis.physicalStock.byWarehouse).map(([wh, stats]) => `   ${wh}: ${stats.quantity.toFixed(0)} unidades | €${stats.value.toFixed(2)}`).join('\n') || '   N/A'}

🏆 TOP 5 PRODUTOS POR VALOR
${analysis.physicalStock.topProducts.slice(0, 5).map((p, i) => `   ${i + 1}. ${p.productCode}: ${p.description.substring(0, 40)}
      Quantidade: ${p.quantity.toFixed(0)} ${p.unitValue > 0 ? `| Valor Unitário: €${p.unitValue.toFixed(2)}` : ''}
      Valor Total: €${p.value.toFixed(2)}`).join('\n')}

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
//# sourceMappingURL=inventory-extractor.js.map