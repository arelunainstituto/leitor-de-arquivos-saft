import { beforeAll, afterAll, afterEach, vi } from 'vitest';
import { config } from 'dotenv';
// Carregar variáveis de ambiente de teste
config({ path: '.env.test' });
// Configurar variáveis de ambiente para testes
beforeAll(() => {
    process.env['NODE_ENV'] = 'test';
    process.env['PORT'] = '3999';
    process.env['LOG_LEVEL'] = 'error';
    process.env['UPLOAD_DIR'] = './tests/temp-uploads';
    process.env['SUPABASE_URL'] = 'http://localhost:54321';
    process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test-key';
    process.env['JWT_SECRET'] = 'test-secret-key-for-testing-only';
});
afterAll(async () => {
    // Cleanup global
});
afterEach(() => {
    // Limpar mocks após cada teste
    vi.clearAllMocks();
});
// Mock do logger para testes
vi.mock('../src/utils/logger.js', () => ({
    logger: {
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
    },
    logSAFTImport: {
        start: vi.fn(),
        progress: vi.fn(),
        success: vi.fn(),
        error: vi.fn()
    }
}));
//# sourceMappingURL=setup.js.map