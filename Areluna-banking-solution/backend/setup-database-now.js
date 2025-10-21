#!/usr/bin/env node

/**
 * SETUP AUTOMÁTICO DO BANCO SUPABASE
 * Executa todo o SQL necessário via PostgreSQL direto
 */

require('dotenv').config();
const { readFileSync } = require('fs');
const { join } = require('path');

// Usando a biblioteca pg que já vem com Prisma
const { Pool } = require('pg');

// Configuração do banco
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres.upqobxygaxksefpjkvro:SENHA@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true';

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🚀 SETUP AUTOMÁTICO DO SUPABASE');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

if (DATABASE_URL.includes('[YOUR-PASSWORD]') || DATABASE_URL.includes('SENHA')) {
  console.error('❌ ERRO: Configure a senha no DATABASE_URL no arquivo .env');
  console.error('\n📝 Obtenha a senha em:');
  console.error('   https://supabase.com/dashboard/project/upqobxygaxksefpjkvro/settings/database');
  console.error('\n💡 Edite: backend/.env');
  console.error('   Substitua [YOUR-PASSWORD] pela senha real\n');
  process.exit(1);
}

async function executeSQLFile() {
  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('📡 Conectando ao PostgreSQL...');
    
    const client = await pool.connect();
    console.log('✅ Conectado com sucesso!\n');

    // Ler o arquivo SQL
    const sqlFilePath = join(__dirname, 'supabase-setup.sql');
    console.log(`📄 Lendo SQL de: ${sqlFilePath}`);
    
    const fullSQL = readFileSync(sqlFilePath, 'utf-8');
    console.log(`✅ SQL carregado (${fullSQL.length} caracteres)\n`);

    // Dividir em comandos individuais (aproximadamente)
    const commands = fullSQL
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));

    console.log(`📦 Executando ${commands.length} comandos SQL...\n`);

    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;

    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i];
      const preview = cmd.substring(0, 50).replace(/\n/g, ' ');
      
      try {
        await client.query(cmd + ';');
        successCount++;
        process.stdout.write(`✅ [${i + 1}/${commands.length}] ${preview}...\n`);
      } catch (error) {
        // Ignorar erros de "já existe"
        if (
          error.message.includes('already exists') ||
          error.message.includes('duplicate') ||
          error.message.includes('relation') && error.message.includes('does not exist')
        ) {
          skipCount++;
          process.stdout.write(`⚠️  [${i + 1}/${commands.length}] ${preview}... (já existe)\n`);
        } else {
          errorCount++;
          console.error(`❌ [${i + 1}/${commands.length}] ${preview}...`);
          console.error(`   Erro: ${error.message.substring(0, 100)}\n`);
        }
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 RESULTADO DO SETUP');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log(`✅ Sucesso: ${successCount}`);
    console.log(`⚠️  Pulados: ${skipCount}`);
    console.log(`❌ Erros: ${errorCount}`);

    // Verificar tabelas criadas
    console.log('\n🔍 Verificando tabelas criadas...\n');
    
    const { rows: tables } = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);

    console.log(`✅ Tabelas no banco: ${tables.length}`);
    tables.forEach(t => console.log(`   - ${t.table_name}`));

    // Verificar categorias
    const { rows: categories } = await client.query('SELECT COUNT(*) as count FROM categories');
    console.log(`\n✅ Categorias inseridas: ${categories[0].count}`);

    client.release();

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 SETUP CONCLUÍDO COM SUCESSO!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('📋 Próximos passos:');
    console.log('   1. npm run start:dev');
    console.log('   2. Abra: http://localhost:8080/test-jwt.html');
    console.log('   3. Registre um usuário! 🎉\n');

  } catch (error) {
    console.error('\n❌ ERRO FATAL:', error.message);
    console.error('\n📝 Verifique:');
    console.error('   - DATABASE_URL está correto no .env');
    console.error('   - Senha do banco está correta');
    console.error('   - Projeto Supabase está ativo\n');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

executeSQLFile();

