import { AppError, AppErrorCode } from "./client";

export function toToastMessage(err: AppError): string {
  switch (err.code) {
    case "UNAUTHORIZED":
      return "Sessão expirada ou não autorizada.";
    case "FORBIDDEN":
      return "Sem permissão para executar esta ação.";
    case "NOT_FOUND":
      return "Recurso não encontrado.";
    case "VALIDATION_ERROR":
      return "Dados inválidos. Revise o formulário.";
    case "SERVER_ERROR":
      return "Erro no servidor. Tente novamente em instantes.";
    case "TIMEOUT":
      return "Tempo de resposta excedido.";
    case "NETWORK_ERROR":
      return "Falha de rede. Verifique sua conexão.";
    default:
      return "Ocorreu um erro inesperado.";
  }
}

export function makeError(code: AppErrorCode, message: string, details?: unknown): AppError {
  return { code, message, details };
}