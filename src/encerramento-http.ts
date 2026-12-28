/**
 * Encerramento gracioso do transporte HTTP (ESP-10, 2026-12-28).
 *
 * SIGTERM e SIGINT param de aceitar conexão nova, fecham as ociosas
 * na hora e deixam a consulta jurídica em andamento responder. Se
 * alguma conexão travar além do prazo, tudo é fechado à força e o
 * processo sai com código um, para o orquestrador ver a falha.
 * Segundo sinal durante a drenagem é ignorado: não acelera nem trava.
 */
export interface ServidorDrenavel {
  close: (aoFechar: (erro?: Error) => void) => void;
  closeIdleConnections?: () => void;
  closeAllConnections?: () => void;
}

export interface ProcessoDeSinal {
  once: (sinal: "SIGTERM" | "SIGINT", ouvinte: () => void) => void;
  exit: (codigo: number) => void;
}

export const PRAZO_DRENAGEM_MS = 10_000;

export function instalarEncerramentoGracioso(opcoes: {
  servidor: ServidorDrenavel;
  prazoMs?: number;
  processo?: ProcessoDeSinal;
  registrar?: (mensagem: string) => void;
}): () => void {
  const prazoMs = opcoes.prazoMs ?? PRAZO_DRENAGEM_MS;
  const processo: ProcessoDeSinal = opcoes.processo ?? process;
  const registrar =
    opcoes.registrar ??
    ((mensagem: string) => {
      console.error(mensagem);
    });
  let encerrando = false;
  const encerrar = (sinal: string): void => {
    if (encerrando) return;
    encerrando = true;
    registrar(
      `[lgpd-mcp] ${sinal} recebido, drenando conexões por até ${String(prazoMs)} ms`,
    );
    opcoes.servidor.closeIdleConnections?.();
    const forcado = setTimeout(() => {
      registrar("[lgpd-mcp] prazo de drenagem estourado, fechando à força");
      opcoes.servidor.closeAllConnections?.();
      processo.exit(1);
    }, prazoMs);
    forcado.unref();
    opcoes.servidor.close(() => {
      clearTimeout(forcado);
      registrar("[lgpd-mcp] conexões drenadas, encerrando");
      processo.exit(0);
    });
  };
  processo.once("SIGTERM", () => {
    encerrar("SIGTERM");
  });
  processo.once("SIGINT", () => {
    encerrar("SIGINT");
  });
  return () => {
    encerrar("manual");
  };
}
