import * as cron from 'node-cron';
import { config, COMPANY_MAPPINGS } from '../config/environment.js';
import { logger } from '../utils/logger.js';
import { supabaseService } from './supabase.js';

export interface PendingSAFTAlert {
  companyCode: string;
  companyName: string;
  periodLabel: string;
  daysOverdue: number;
  lastImportDate?: string;
}

export class CronService {
  private jobs: Map<string, cron.ScheduledTask> = new Map();

  setupCronJobs(): void {
    if (!config.ENABLE_CRON) {
      logger.info('Cron jobs disabled by configuration');
      return;
    }

    // Monthly SAF-T reminder - runs on 10th of each month at 9:00 AM
    this.scheduleJob('saft-monthly-reminder', '0 9 10 * *', async () => {
      await this.checkPendingSAFTImports();
    });

    // Daily health check - runs every day at 6:00 AM
    this.scheduleJob('daily-health-check', '0 6 * * *', async () => {
      await this.performHealthCheck();
    });

    // Weekly cleanup - runs every Sunday at 2:00 AM
    this.scheduleJob('weekly-cleanup', '0 2 * * 0', async () => {
      await this.performWeeklyCleanup();
    });

    logger.info('Cron jobs scheduled successfully', {
      timezone: config.CRON_TIMEZONE,
      jobs: Array.from(this.jobs.keys())
    });
  }

  private scheduleJob(name: string, schedule: string, task: () => Promise<void>): void {
    try {
      const job = cron.schedule(schedule, async () => {
        logger.info(`Starting cron job: ${name}`);
        const startTime = Date.now();
        
        try {
          await task();
          const duration = Date.now() - startTime;
          logger.info(`Cron job completed: ${name}`, { duration: `${duration}ms` });
        } catch (error) {
          logger.error(`Cron job failed: ${name}`, { error });
        }
      }, {
        timezone: config.CRON_TIMEZONE
      });

      this.jobs.set(name, job);
      logger.info(`Scheduled cron job: ${name}`, { schedule, timezone: config.CRON_TIMEZONE });
    } catch (error) {
      logger.error(`Failed to schedule cron job: ${name}`, { error });
    }
  }

  private async checkPendingSAFTImports(): Promise<void> {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    
    // Check previous month
    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const previousYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const previousPeriodLabel = `${previousYear}-${String(previousMonth).padStart(2, '0')}`;
    
    const pendingAlerts: PendingSAFTAlert[] = [];
    
    // Check each company
    for (const [companyCode, companyInfo] of Object.entries(COMPANY_MAPPINGS)) {
      try {
        const company = await supabaseService.getCompanyByCode(companyCode);
        if (!company) {
          logger.warn(`Company not found in database: ${companyCode}`);
          continue;
        }

        // Check if SAF-T was imported for previous month
        const hasImport = await this.checkSAFTImportExists(companyCode, previousPeriodLabel);
        
        if (!hasImport) {
          const daysOverdue = currentDate.getDate(); // Days since month started
          
          pendingAlerts.push({
            companyCode,
            companyName: companyInfo.name,
            periodLabel: previousPeriodLabel,
            daysOverdue
          });
        }
      } catch (error) {
        logger.error(`Failed to check SAF-T import for company: ${companyCode}`, { error });
      }
    }

    if (pendingAlerts.length > 0) {
      await this.sendPendingSAFTAlerts(pendingAlerts);
    } else {
      logger.info('All companies have imported SAF-T for previous month', { 
        period: previousPeriodLabel 
      });
    }
  }

  private async checkSAFTImportExists(companyCode: string, periodLabel: string): Promise<boolean> {
    try {
      // This would check the saft_import_jobs table for completed imports
      // For now, we'll use a simple check
      const company = await supabaseService.getCompanyByCode(companyCode);
      if (!company) return false;

      const vatReturn = await supabaseService.getVATReturnByPeriod(company.id, periodLabel);
      return vatReturn !== null;
    } catch (error) {
      logger.error('Failed to check SAF-T import existence', { companyCode, periodLabel, error });
      return false;
    }
  }

  private async sendPendingSAFTAlerts(alerts: PendingSAFTAlert[]): Promise<void> {
    logger.warn('Pending SAF-T imports detected', {
      count: alerts.length,
      alerts: alerts.map(alert => ({
        company: alert.companyName,
        period: alert.periodLabel,
        daysOverdue: alert.daysOverdue
      }))
    });

    // Here you would integrate with your notification system
    // For example: email, Slack, Teams, etc.
    
    // For now, we'll just log the alerts
    for (const alert of alerts) {
      logger.warn(`SAF-T import pending: ${alert.companyName}`, {
        companyCode: alert.companyCode,
        period: alert.periodLabel,
        daysOverdue: alert.daysOverdue,
        message: `SAF-T import for ${alert.periodLabel} is ${alert.daysOverdue} days overdue`
      });
    }

    // You could also create dashboard notifications or send emails here
    await this.createDashboardNotifications(alerts);
  }

  private async createDashboardNotifications(alerts: PendingSAFTAlert[]): Promise<void> {
    // This would create notifications in your dashboard system
    // For now, we'll just log that notifications would be created
    
    for (const alert of alerts) {
      logger.info('Dashboard notification created', {
        type: 'saft_import_overdue',
        companyCode: alert.companyCode,
        period: alert.periodLabel,
        severity: alert.daysOverdue > 15 ? 'high' : 'medium'
      });
    }
  }

  private async performHealthCheck(): Promise<void> {
    const healthChecks = [
      { name: 'Supabase Connection', check: () => this.checkSupabaseConnection() },
      { name: 'File System', check: () => this.checkFileSystem() },
      { name: 'Memory Usage', check: () => this.checkMemoryUsage() }
    ];

    const results = [];

    for (const healthCheck of healthChecks) {
      try {
        const result = await healthCheck.check();
        results.push({ name: healthCheck.name, status: 'healthy', ...result });
      } catch (error) {
        results.push({ 
          name: healthCheck.name, 
          status: 'unhealthy', 
          error: (error as Error).message 
        });
        logger.error(`Health check failed: ${healthCheck.name}`, { error });
      }
    }

    const unhealthyChecks = results.filter(r => r.status === 'unhealthy');
    
    if (unhealthyChecks.length > 0) {
      logger.error('Health check failures detected', { 
        failures: unhealthyChecks.length,
        details: unhealthyChecks 
      });
    } else {
      logger.info('All health checks passed', { results });
    }
  }

  private async checkSupabaseConnection(): Promise<any> {
    const vatRates = await supabaseService.getVATRates();
    return { vatRatesCount: vatRates.length };
  }

  private async checkFileSystem(): Promise<any> {
    const { promises: fs } = await import('fs');
    await fs.access(config.UPLOAD_DIR);
    const stats = await fs.stat(config.UPLOAD_DIR);
    return { uploadDirExists: true, isDirectory: stats.isDirectory() };
  }

  private async checkMemoryUsage(): Promise<any> {
    const memUsage = process.memoryUsage();
    const memUsageMB = {
      rss: Math.round(memUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      external: Math.round(memUsage.external / 1024 / 1024)
    };

    // Alert if memory usage is high
    if (memUsageMB.heapUsed > 512) {
      logger.warn('High memory usage detected', memUsageMB);
    }

    return memUsageMB;
  }

  private async performWeeklyCleanup(): Promise<void> {
    logger.info('Starting weekly cleanup');

    try {
      // Clean up old upload files (older than 30 days)
      await this.cleanupOldFiles();
      
      // Clean up old log files
      await this.cleanupOldLogs();
      
      logger.info('Weekly cleanup completed successfully');
    } catch (error) {
      logger.error('Weekly cleanup failed', { error });
    }
  }

  private async cleanupOldFiles(): Promise<void> {
    const { promises: fs } = await import('fs');
    const path = await import('path');
    
    try {
      const files = await fs.readdir(config.UPLOAD_DIR);
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      let deletedCount = 0;

      for (const file of files) {
        const filePath = path.join(config.UPLOAD_DIR, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime.getTime() < thirtyDaysAgo) {
          await fs.unlink(filePath);
          deletedCount++;
        }
      }

      logger.info('Old files cleanup completed', { deletedCount });
    } catch (error) {
      logger.error('Failed to cleanup old files', { error });
    }
  }

  private async cleanupOldLogs(): Promise<void> {
    // This would clean up old log files
    // Implementation depends on your logging setup
    logger.info('Log cleanup completed (placeholder)');
  }

  stopAllJobs(): void {
    for (const [name, job] of this.jobs) {
      job.stop();
      logger.info(`Stopped cron job: ${name}`);
    }
    this.jobs.clear();
  }

  getJobStatus(): Array<{ name: string; running: boolean }> {
    return Array.from(this.jobs.entries()).map(([name, job]) => ({
      name,
      running: job.getStatus() === 'scheduled'
    }));
  }
}

// Singleton instance
const cronService = new CronService();

export const setupCronJobs = (): void => {
  cronService.setupCronJobs();
};

export const stopCronJobs = (): void => {
  cronService.stopAllJobs();
};

export const getCronJobStatus = (): Array<{ name: string; running: boolean }> => {
  return cronService.getJobStatus();
};