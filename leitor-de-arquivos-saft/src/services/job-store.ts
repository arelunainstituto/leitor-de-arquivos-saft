/**
 * 🗄️ JOB STORE - Armazenamento em memória para modo de desenvolvimento
 * 
 * Armazena jobs e dados parseados temporariamente
 */

export interface StoredJob {
  jobId: string;
  filename: string;
  companyCode: string;
  companyName?: string;
  periodLabel: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  parsedData: any;
  stats: any;
  error?: string;
}

/**
 * Armazenamento em memória para jobs
 */
class JobStore {
  private jobs: Map<string, StoredJob> = new Map();
  
  /**
   * Armazena um job
   */
  set(jobId: string, job: StoredJob): void {
    this.jobs.set(jobId, job);
    
    // Limitar a 100 jobs em memória (cleanup automático)
    if (this.jobs.size > 100) {
      const oldestJobId = this.jobs.keys().next().value;
      this.jobs.delete(oldestJobId);
    }
  }
  
  /**
   * Obtém um job
   */
  get(jobId: string): StoredJob | undefined {
    return this.jobs.get(jobId);
  }
  
  /**
   * Lista todos os jobs
   */
  list(): StoredJob[] {
    return Array.from(this.jobs.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  
  /**
   * Remove um job
   */
  delete(jobId: string): boolean {
    return this.jobs.delete(jobId);
  }
  
  /**
   * Limpa todos os jobs
   */
  clear(): void {
    this.jobs.clear();
  }
  
  /**
   * Obtém estatísticas
   */
  getStats() {
    return {
      total: this.jobs.size,
      completed: Array.from(this.jobs.values()).filter(j => j.status === 'completed').length,
      failed: Array.from(this.jobs.values()).filter(j => j.status === 'failed').length,
      pending: Array.from(this.jobs.values()).filter(j => j.status === 'pending' || j.status === 'processing').length
    };
  }
}

// Singleton
export const jobStore = new JobStore();

export default jobStore;


