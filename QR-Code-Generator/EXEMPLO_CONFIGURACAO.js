// EXEMPLO - Como deve ficar o supabase-config.js após configuração
// NÃO use estas credenciais - são apenas exemplo!

// Supabase Configuration
// Substitua com suas credenciais reais do projeto Supabase
const SUPABASE_URL = 'https://abcdefghijklmnop.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYzOTU4NzIwMCwiZXhwIjoxOTU1MTYzMjAwfQ.exemplo-token-nao-usar';

// Initialize Supabase client
const supabase = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// INSTRUÇÕES:
// 1. Vá para seu projeto Supabase
// 2. Settings → API
// 3. Copie "Project URL" e "anon public key"
// 4. Substitua os valores acima
// 5. Salve o arquivo
// 6. Reinicie o servidor (npm start)

// VERIFICAÇÃO:
// - URL deve começar com https://
// - URL deve terminar com .supabase.co
// - Chave deve começar com eyJ
// - Chave deve ser muito longa (centenas de caracteres)

// EXEMPLO DE CREDENCIAIS REAIS (formato):
// URL: https://xkqpqwerty123456.supabase.co
// KEY: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhrcXBxd2VydHkxMjM0NTYiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDE1NTU2MDAwfQ.muito-mais-texto-aqui-token-completo