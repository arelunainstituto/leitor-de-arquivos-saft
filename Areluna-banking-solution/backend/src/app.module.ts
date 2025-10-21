import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SupabaseModule } from './supabase/supabase.module';
// Temporariamente desabilitados - precisam ser atualizados para Supabase
// import { AuthModule } from './auth/auth.module';
// import { JwtAuthGuard } from './auth/jwt/jwt-auth.guard';
// import { RevolutAuthModule } from './auth/revolut/revolut-auth.module';
// import { AccountsModule } from './api/accounts/accounts.module';
// import { TransactionsModule } from './api/transactions/transactions.module';

@Module({
  imports: [
    // Configuração de variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Supabase Client
    SupabaseModule,
    // Temporariamente desabilitados - precisam ser atualizados para Supabase
    // AuthModule,
    // RevolutAuthModule,
    // AccountsModule,
    // TransactionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
