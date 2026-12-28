import { describe, expect, it, vi } from "vitest";
import {
  instalarEncerramentoGracioso,
  PRAZO_DRENAGEM_MS,
  type ProcessoDeSinal,
  type ServidorDrenavel,
} from "../encerramento-http.js";

// ESP-10 (2026-12-28): a drenagem para de aceitar, fecha ociosa,
// espera a consulta em andamento e só força depois do prazo.
function cenario(opcoes: { fechaSozinho: boolean; comFechamentos: boolean }) {
  const ouvintes = new Map<string, () => void>();
  const processo: ProcessoDeSinal = {
    once: (sinal, ouvinte) => {
      ouvintes.set(sinal, ouvinte);
    },
    exit: vi.fn(),
  };
  const servidor: ServidorDrenavel = {
    close: vi.fn((aoFechar: (erro?: Error) => void) => {
      if (opcoes.fechaSozinho) aoFechar();
    }),
    ...(opcoes.comFechamentos
      ? { closeIdleConnections: vi.fn(), closeAllConnections: vi.fn() }
      : {}),
  };
  const mensagens: string[] = [];
  const encerrar = instalarEncerramentoGracioso({
    servidor,
    prazoMs: 50,
    processo,
    registrar: (m) => {
      mensagens.push(m);
    },
  });
  return { ouvintes, processo, servidor, mensagens, encerrar };
}

describe("ESP-10 encerramento gracioso do HTTP", () => {
  it("prazo declarado é de 10 segundos", () => {
    expect(PRAZO_DRENAGEM_MS).toBe(10_000);
  });

  it("SIGTERM fecha ociosa, drena e sai com código zero", () => {
    const c = cenario({ fechaSozinho: true, comFechamentos: true });
    c.ouvintes.get("SIGTERM")?.();
    expect(c.servidor.closeIdleConnections).toHaveBeenCalledTimes(1);
    expect(c.servidor.close).toHaveBeenCalledTimes(1);
    expect(c.processo.exit).toHaveBeenCalledWith(0);
    expect(c.mensagens.join(" ")).toContain("drenadas");
  });

  it("segundo sinal durante a drenagem não fecha duas vezes", () => {
    const c = cenario({ fechaSozinho: false, comFechamentos: true });
    c.ouvintes.get("SIGTERM")?.();
    c.ouvintes.get("SIGINT")?.();
    c.encerrar();
    expect(c.servidor.close).toHaveBeenCalledTimes(1);
  });

  it("conexão travada além do prazo fecha à força com código um", () => {
    vi.useFakeTimers();
    try {
      const c = cenario({ fechaSozinho: false, comFechamentos: true });
      c.ouvintes.get("SIGINT")?.();
      vi.advanceTimersByTime(50);
      expect(c.servidor.closeAllConnections).toHaveBeenCalledTimes(1);
      expect(c.processo.exit).toHaveBeenCalledWith(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("servidor sem fechamento seletivo ainda drena pelo close", () => {
    const c = cenario({ fechaSozinho: true, comFechamentos: false });
    c.encerrar();
    expect(c.processo.exit).toHaveBeenCalledWith(0);
  });

  it("prazo e registro padrão valem sem opção informada", () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const ouvintes = new Map<string, () => void>();
      const processo = {
        once: (s: string, f: () => void) => {
          ouvintes.set(s, f);
        },
        exit: vi.fn(),
      };
      instalarEncerramentoGracioso({
        servidor: {
          close: (cb: (e?: Error) => void) => {
            cb();
          },
        },
        processo,
      });
      ouvintes.get("SIGTERM")?.();
      expect(processo.exit).toHaveBeenCalledWith(0);
      expect(erro).toHaveBeenCalled();
    } finally {
      erro.mockRestore();
    }
  });
});
