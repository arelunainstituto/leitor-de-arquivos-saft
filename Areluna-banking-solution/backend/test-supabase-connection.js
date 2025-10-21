/**
 * Script simples para testar conexão com Supabase
 * 
 * Uso:
 * 1. Configure DATABASE_URL no .env
 * 2. Execute: node test-supabase-connection.js
 */

require('dotenv').config();
const { Client } = require('pg');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

async function testSupabaseConnection() {
  console.log('\n' + colors.cyan + '🔍 Testando conexão com Supabase...' + colors.reset + '\n');

  // Verificar se DATABASE_URL existe
  if (!process.env.DATABASE_URL) {
    console.error(colors.red + '❌ DATABASE_URL não configurada no .env' + colors.reset);
    console.log(colors.yellow + '\n📝 Configure o arquivo .env com sua DATABASE_URL do Supabase' + colors.reset);
    process.exit(1);
  }

  console.log(colors.blue + '📍 DATABASE_URL encontrada' + colors.reset);
  console.log(colors.blue + '🔗 Conectando...' + colors.reset + '\n');

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    // 1. Conectar
    await client.connect();
    console.log(colors.green + '✅ Conectado ao Supabase com sucesso!' + colors.reset + '\n');

    // 2. Testar query básica
    console.log(colors.blue + '📊 Executando queries de teste...' + colors.reset + '\n');
    
    const versionResult = await client.query('SELECT version()');
    console.log(colors.green + '✅ PostgreSQL versão:' + colors.reset);
    console.log('   ' + versionResult.rows[0].version.split(',')[0] + '\n');

    // 3. Listar tabelas
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    
    console.log(colors.green + `✅ Tabelas encontradas: ${tablesResult.rows.length}` + colors.reset);
    tablesResult.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.table_name}`);
    });
    console.log('');

    // 4. Contar usuários
    try {
      const usersResult = await client.query('SELECT COUNT(*) FROM users');
      console.log(colors.green + `✅ Usuários no banco: ${usersResult.rows[0].count}` + colors.reset);
    } catch (err) {
      console.log(colors.yellow + '⚠️  Tabela "users" não existe ainda' + colors.reset);
      console.log(colors.yellow + '   Execute o script supabase-setup.sql no Supabase SQL Editor' + colors.reset);
    }

    // 5. Contar categorias
    try {
      const categoriesResult = await client.query('SELECT COUNT(*) FROM categories');
      console.log(colors.green + `✅ Categorias no banco: ${categoriesResult.rows[0].count}` + colors.reset);
    } catch (err) {
      console.log(colors.yellow + '⚠️  Tabela "categories" não existe ainda' + colors.reset);
    }

    // 6. Contar contas
    try {
      const accountsResult = await client.query('SELECT COUNT(*) FROM accounts');
      console.log(colors.green + `✅ Contas no banco: ${accountsResult.rows[0].count}` + colors.reset);
    } catch (err) {
      console.log(colors.yellow + '⚠️  Tabela "accounts" não existe ainda' + colors.reset);
    }

    console.log('\n' + colors.green + '🎉 Teste concluído com sucesso!' + colors.reset);
    console.log(colors.cyan + '\n📚 Próximos passos:' + colors.reset);
    console.log('   1. Se as tabelas não existem, execute: supabase-setup.sql no Supabase SQL Editor');
    console.log('   2. Inicie o backend: npm run start:dev');
    console.log('   3. Teste a API: curl http://localhost:4000/health\n');

  } catch (err) {
    console.error(colors.red + '\n❌ Erro ao conectar:' + colors.reset);
    console.error(colors.red + err.message + colors.reset + '\n');

    console.log(colors.yellow + '💡 Possíveis soluções:' + colors.reset);
    console.log('   1. Verifique se a DATABASE_URL está correta no .env');
    console.log('   2. Verifique se a senha está correta');
    console.log('   3. Verifique se o projeto Supabase está ativo');
    console.log('   4. Tente usar "Direct connection" ao invés de "Connection pooling"\n');
    
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Executar teste
testSupabaseConnection();

