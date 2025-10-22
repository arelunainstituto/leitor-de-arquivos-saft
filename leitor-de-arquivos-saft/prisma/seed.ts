import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Criar empresas do Grupo AreLuna
  const companies = await Promise.all([
    prisma.company.upsert({
      where: { code: 'INST' },
      update: {},
      create: {
        code: 'INST',
        name: 'Instituto AreLuna',
        legalName: 'INSTITUTO ARELUNA MEDICINA DENTÁRIA AVANÇADA, LDA',
        taxNumber: '516562240',
        address: 'RUA JULIO DINIS, 194 R/C',
        city: 'PORTO',
        postalCode: '4050-024',
        country: 'PT',
        fiscalYear: 2025,
        isActive: true
      }
    }),
    
    prisma.company.upsert({
      where: { code: 'PINK' },
      update: {},
      create: {
        code: 'PINK',
        name: 'Pinklegion',
        legalName: 'PINKLEGION, LDA',
        taxNumber: '123456789', // Substitua pelo NIF real
        city: 'LISBOA',
        country: 'PT',
        fiscalYear: 2025,
        isActive: true
      }
    }),
    
    prisma.company.upsert({
      where: { code: 'PROST' },
      update: {},
      create: {
        code: 'PROST',
        name: 'ProStoral',
        legalName: 'PROSTORAL, LDA',
        taxNumber: '987654321', // Substitua pelo NIF real
        city: 'PORTO',
        country: 'PT',
        fiscalYear: 2025,
        isActive: true
      }
    })
  ]);

  console.log(`✅ Created ${companies.length} companies`);

  // 2. Criar utilizador admin
  const adminPassword = await bcrypt.hash('Admin@2025', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@areluna.pt' },
    update: {},
    create: {
      email: 'admin@areluna.pt',
      passwordHash: adminPassword,
      name: 'Administrador',
      role: 'ADMIN',
      isActive: true
    }
  });

  console.log(`✅ Created admin user: ${admin.email}`);

  // 3. Dar acesso do admin a todas as empresas
  for (const company of companies) {
    await prisma.companyUser.upsert({
      where: {
        userId_companyId: {
          userId: admin.id,
          companyId: company.id
        }
      },
      update: {},
      create: {
        userId: admin.id,
        companyId: company.id,
        role: 'OWNER',
        canUpload: true,
        canExport: true,
        canDelete: true
      }
    });
  }

  console.log(`✅ Granted admin access to all companies`);

  // 4. Criar utilizador de teste
  const testPassword = await bcrypt.hash('Test@2025', 10);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'teste@areluna.pt' },
    update: {},
    create: {
      email: 'teste@areluna.pt',
      passwordHash: testPassword,
      name: 'Utilizador Teste',
      role: 'USER',
      isActive: true
    }
  });

  console.log(`✅ Created test user: ${testUser.email}`);

  // 5. Dar acesso do teste user ao Instituto AreLuna
  await prisma.companyUser.upsert({
    where: {
      userId_companyId: {
        userId: testUser.id,
        companyId: companies[0].id // INST
      }
    },
    update: {},
    create: {
      userId: testUser.id,
      companyId: companies[0].id,
      role: 'MEMBER',
      canUpload: true,
      canExport: true,
      canDelete: false
    }
  });

  console.log(`✅ Granted test user access to Instituto AreLuna`);

  // 6. Configurações do sistema
  const configs = [
    {
      key: 'MAX_FILE_SIZE',
      value: '52428800', // 50MB
      description: 'Tamanho máximo de arquivo SAF-T em bytes'
    },
    {
      key: 'SESSION_EXPIRY_HOURS',
      value: '24',
      description: 'Tempo de expiração da sessão em horas'
    },
    {
      key: 'ENABLE_AUDIT_LOG',
      value: 'true',
      description: 'Habilitar logs de auditoria',
      isPublic: true
    },
    {
      key: 'DEFAULT_VAT_RATE',
      value: '23',
      description: 'Taxa de IVA padrão (%)'
    }
  ];

  for (const config of configs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: { value: config.value },
      create: config
    });
  }

  console.log(`✅ Created ${configs.length} system configurations`);

  // 7. Criar conta bancária de exemplo
  const bankAccount = await prisma.bankAccount.create({
    data: {
      companyId: companies[0].id, // INST
      accountNumber: 'PT50000000000000000000000', // Exemplo de IBAN
      bankName: 'Banco Exemplo',
      bankCode: 'EXPL',
      accountType: 'BUSINESS',
      currency: 'EUR',
      balance: 0,
      isActive: true
    }
  });

  console.log(`✅ Created bank account for ${companies[0].name}`);

  console.log('\n🎉 Seeding completed successfully!\n');
  console.log('📧 Admin credentials:');
  console.log('   Email: admin@areluna.pt');
  console.log('   Password: Admin@2025\n');
  console.log('📧 Test user credentials:');
  console.log('   Email: teste@areluna.pt');
  console.log('   Password: Test@2025\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

