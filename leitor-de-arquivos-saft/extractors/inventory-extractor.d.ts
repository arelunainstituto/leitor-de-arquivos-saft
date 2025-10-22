/**
 * 📦 EXTRACTOR: INVENTÁRIO E STOCKS
 *
 * Extrai movimentos de inventário, stocks e valorizações
 */
export interface PhysicalStock {
    productCode: string;
    productDescription: string;
    productCategory?: string;
    warehouseID?: string;
    locationID?: string;
    closingStockQuantity: number;
    unitOfMeasure: string;
    closingStockValue: number;
    openingStockValue?: number;
    stockAccountingMethod?: string;
}
export interface StockMovement {
    productCode: string;
    productDescription: string;
    movementDate: string;
    movementType: string;
    quantity: number;
    unitOfMeasure: string;
    unitCost?: number;
    totalValue?: number;
    documentNumber?: string;
    documentType?: string;
    customerID?: string;
    supplierID?: string;
    warehouseID?: string;
    locationID?: string;
    description?: string;
    sourceID?: string;
    systemEntryDate?: string;
}
export interface InventoryAnalysis {
    physicalStock: {
        total: number;
        totalValue: number;
        byWarehouse: Record<string, {
            quantity: number;
            value: number;
        }>;
        byCategory: Record<string, {
            quantity: number;
            value: number;
        }>;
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
        dateRange: {
            start: string;
            end: string;
        };
    };
    turnover: {
        averageStockValue: number;
        turnoverRatio?: number;
        daysOfStock?: number;
    };
}
/**
 * Extrai stocks físicos
 */
export declare function extractPhysicalStock(data: any): PhysicalStock[];
/**
 * Extrai movimentos de stocks
 */
export declare function extractStockMovements(data: any): StockMovement[];
/**
 * Análise completa de inventário
 */
export declare function analyzeInventory(data: any): InventoryAnalysis;
/**
 * Formata análise para apresentação
 */
export declare function formatInventorySummary(analysis: InventoryAnalysis): string;
declare const _default: {
    extractPhysicalStock: typeof extractPhysicalStock;
    extractStockMovements: typeof extractStockMovements;
    analyzeInventory: typeof analyzeInventory;
    formatInventorySummary: typeof formatInventorySummary;
};
export default _default;
//# sourceMappingURL=inventory-extractor.d.ts.map