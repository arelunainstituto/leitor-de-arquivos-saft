import { PaginationParams, PaginationResult } from '../types/data-explorer.types.js';

/**
 * Pagination Service
 * Serviço para lidar com paginação, filtros e ordenação
 */

export class PaginationService {
  /**
   * Aplica paginação a um array de dados
   */
  static paginate<T>(
    data: T[],
    params: PaginationParams
  ): PaginationResult<T> {
    const startTime = Date.now();
    
    // 1. Aplicar filtros (se houver)
    let filteredData = data;
    if (params.filters) {
      filteredData = this.applyFilters(data, params.filters);
    }

    // 2. Aplicar busca global (se houver)
    if (params.q) {
      filteredData = this.applySearch(filteredData, params.q);
    }

    // 3. Aplicar ordenação
    if (params.sort) {
      filteredData = this.applySort(filteredData, params.sort);
    }

    // 4. Calcular paginação
    const total = filteredData.length;
    const totalPages = Math.ceil(total / params.pageSize);
    const page = Math.max(1, Math.min(params.page, totalPages || 1));
    
    const start = (page - 1) * params.pageSize;
    const end = start + params.pageSize;
    const paginatedData = filteredData.slice(start, end);

    const queryTime = Date.now() - startTime;

    return {
      success: true,
      data: paginatedData,
      pagination: {
        page,
        pageSize: params.pageSize,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      filters: params.filters,
      sorting: params.sort ? this.parseSortParam(params.sort) : undefined,
      meta: {
        queryTime: `${queryTime}ms`,
        cached: false,
      },
    };
  }

  /**
   * Aplica filtros aos dados
   */
  private static applyFilters<T>(data: T[], filters: Record<string, any>): T[] {
    return data.filter((item) => {
      for (const [key, value] of Object.entries(filters)) {
        if (value === null || value === undefined || value === '') {
          continue;
        }

        const itemValue = (item as any)[key];

        // Diferentes tipos de filtro
        if (typeof value === 'object') {
          // Range filter (ex: { min: 10, max: 100 })
          if ('min' in value && itemValue < value.min) return false;
          if ('max' in value && itemValue > value.max) return false;
        } else if (typeof value === 'string') {
          // String filter (case insensitive, partial match)
          const itemStr = String(itemValue || '').toLowerCase();
          const filterStr = value.toLowerCase();
          if (!itemStr.includes(filterStr)) return false;
        } else {
          // Exact match
          if (itemValue !== value) return false;
        }
      }
      return true;
    });
  }

  /**
   * Aplica busca global (procura em todos os campos string)
   */
  private static applySearch<T>(data: T[], query: string): T[] {
    const lowerQuery = query.toLowerCase();
    
    return data.filter((item) => {
      // Procura em todos os campos string do objeto
      for (const value of Object.values(item as any)) {
        if (typeof value === 'string' && value.toLowerCase().includes(lowerQuery)) {
          return true;
        }
      }
      return false;
    });
  }

  /**
   * Aplica ordenação aos dados
   */
  private static applySort<T>(data: T[], sortParam: string): T[] {
    const { field, order } = this.parseSortParam(sortParam);
    
    return [...data].sort((a, b) => {
      const aValue = (a as any)[field];
      const bValue = (b as any)[field];

      // Handle null/undefined
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Compare values
      let comparison = 0;
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        // Fallback to string comparison
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return order === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Parse sort parameter (formato: "field:order")
   */
  private static parseSortParam(sortParam: string): { field: string; order: 'asc' | 'desc' } {
    const [field, order = 'asc'] = sortParam.split(':');
    return {
      field,
      order: order.toLowerCase() === 'desc' ? 'desc' : 'asc',
    };
  }

  /**
   * Parse query params do request
   */
  static parseQueryParams(query: Record<string, any>): PaginationParams {
    const page = parseInt(query.page as string) || 1;
    const pageSize = Math.min(parseInt(query.pageSize as string) || 20, 100); // max 100
    const sort = query.sort as string | undefined;
    const q = query.q as string | undefined;

    // Filtros customizados (tudo que não for page, pageSize, sort, q)
    const filters: Record<string, any> = {};
    for (const [key, value] of Object.entries(query)) {
      if (!['page', 'pageSize', 'sort', 'q'].includes(key)) {
        // Parse range filters (ex: priceMin, priceMax)
        if (key.endsWith('Min')) {
          const baseKey = key.replace('Min', '');
          filters[baseKey] = filters[baseKey] || {};
          filters[baseKey].min = parseFloat(value as string);
        } else if (key.endsWith('Max')) {
          const baseKey = key.replace('Max', '');
          filters[baseKey] = filters[baseKey] || {};
          filters[baseKey].max = parseFloat(value as string);
        } else {
          filters[key] = value;
        }
      }
    }

    return {
      page,
      pageSize,
      sort,
      q,
      filters: Object.keys(filters).length > 0 ? filters : undefined,
    };
  }

  /**
   * Calcula estatísticas sobre os dados
   */
  static calculateStats<T>(data: T[], field: string): {
    count: number;
    sum: number;
    avg: number;
    min: number;
    max: number;
  } {
    const values = data.map((item) => (item as any)[field]).filter((v) => typeof v === 'number');
    
    if (values.length === 0) {
      return { count: 0, sum: 0, avg: 0, min: 0, max: 0 };
    }

    const sum = values.reduce((acc, val) => acc + val, 0);
    const avg = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);

    return {
      count: values.length,
      sum,
      avg,
      min,
      max,
    };
  }
}

