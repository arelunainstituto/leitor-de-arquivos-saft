import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3004), // Mudando para porta 3004
  
  // Supabase Configuration (optional in development)
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  
  // Security
  CORS_ORIGINS: z.string().transform(val => val.split(',')).default('http://localhost:3000,http://localhost:3002'),
  JWT_SECRET: z.string().default('change-this-secret-in-production'),
  JWT_EXPIRES_IN: z.string().default('24h'),
  
  // File Upload
  MAX_FILE_SIZE: z.coerce.number().default(25 * 1024 * 1024), // 25MB
  UPLOAD_DIR: z.string().default('./uploads'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Cron Jobs
  ENABLE_CRON: z.coerce.boolean().default(true),
  CRON_TIMEZONE: z.string().default('Europe/Lisbon'),
});

// Validate environment variables
const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parseResult.error.format());
  process.exit(1);
}

export const config = parseResult.data;

// Company mappings for validation
export const COMPANY_MAPPINGS = {
  'INST': {
    code: 'INST',
    name: 'Instituto AreLuna',
    vat_number: '123456789',
    health_provider: true
  },
  'PAPA': {
    code: 'PAPA',
    name: 'Papagaio Fotogénico',
    vat_number: '987654321',
    health_provider: false
  },
  'NUVEN': {
    code: 'NUVEN',
    name: 'Nuvens Autóctones',
    vat_number: '456789123',
    health_provider: false
  },
  'PINK': {
    code: 'PINK',
    name: 'Pinklegion',
    vat_number: '789123456',
    health_provider: false
  },
  'PROST': {
    code: 'PROST',
    name: 'ProStoral',
    vat_number: '321654987',
    health_provider: false
  }
} as const;

// VAT rate mappings
export const VAT_RATE_MAPPINGS = {
  'NOR': 'PT23',  // Normal rate 23%
  'INT': 'PT13',  // Intermediate rate 13%
  'RED': 'PT6',   // Reduced rate 6%
  'ISE': 'ISENTO', // Exempt
  'OUT': 'PT0',   // Out of scope
  'NS': 'PT0'     // Not subject
} as const;

// Health service exemption codes
export const HEALTH_EXEMPTION_CODES = [
  'M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10',
  'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20'
] as const;