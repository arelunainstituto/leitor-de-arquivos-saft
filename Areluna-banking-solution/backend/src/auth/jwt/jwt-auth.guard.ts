import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Guard que valida JWTs em headers Authorization
 * Uso: @UseGuards(JwtAuthGuard)
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Verificar se rota é pública
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Validar JWT usando Passport
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    // Se erro ou usuário não existe
    if (err || !user) {
      const message = info?.message || err?.message || 'Não autenticado';
      this.logger.warn(
        `Acesso negado: ${message} - Path: ${request.path}`,
      );
      throw new UnauthorizedException(message);
    }

    // Log de acesso
    this.logger.debug(
      `Acesso autorizado: ${user.email} - ${request.method} ${request.path}`,
    );

    return user;
  }
}

