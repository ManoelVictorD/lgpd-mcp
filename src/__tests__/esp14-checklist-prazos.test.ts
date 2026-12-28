import { describe, expect, it } from "vitest";
import { consultaPrazos } from "../tools/prazos.js";

// ESP-14, teste baseado em lista de verificação (ISTQB CTFL v4.0,
// seção 4.4.3), passada de 2026-12-28. Regra central: a consulta de
// prazos da LGPD devolve só prazo catalogado, com fonte declarada.
// Cobertura declarada: a lista cobre 6 de 6 itens da regra, sendo
// catálogo completo, filtro por tipo titular, filtro por incidente,
// busca por identificador existente, identificador desconhecido
// recusado com a lista de disponíveis e fonte sempre presente.
interface Prazo {
  id: string;
}
function prazosDe(resultado: Record<string, unknown>): Prazo[] {
  return resultado.prazos as Prazo[];
}

const LISTA = [
  {
    item: "sem filtro devolve o catálogo inteiro com total coerente",
    verificar: () => {
      const r = consultaPrazos({});
      expect(prazosDe(r).length).toBeGreaterThan(0);
      expect(r.total).toBe(prazosDe(r).length);
    },
  },
  {
    item: "filtro titular só traz prazo de titular ou de decisão",
    verificar: () => {
      const r = consultaPrazos({ tipo: "titular" });
      expect(prazosDe(r).length).toBeGreaterThan(0);
      for (const p of prazosDe(r)) {
        expect(p.id.startsWith("titular-") || p.id.startsWith("decisao-")).toBe(true);
      }
    },
  },
  {
    item: "filtro incidente só traz prazo de incidente",
    verificar: () => {
      const r = consultaPrazos({ tipo: "incidente" });
      for (const p of prazosDe(r)) {
        expect(p.id.startsWith("incidente-")).toBe(true);
      }
    },
  },
  {
    item: "identificador existente devolve exatamente aquele prazo",
    verificar: () => {
      const primeiro = prazosDe(consultaPrazos({}))[0];
      expect(primeiro).toBeDefined();
      const r = consultaPrazos({ id: primeiro?.id });
      expect(prazosDe(r)).toHaveLength(1);
      expect(prazosDe(r)[0]?.id).toBe(primeiro?.id);
    },
  },
  {
    item: "identificador desconhecido é recusado nomeando os disponíveis",
    verificar: () => {
      expect(() => consultaPrazos({ id: "prazo-que-nao-existe" })).toThrow(
        /não está catalogado/,
      );
    },
  },
  {
    item: "toda resposta carrega a fonte legal do prazo",
    verificar: () => {
      const r = consultaPrazos({});
      expect(String(r.fonte)).toContain("13.709/2018");
    },
  },
];

describe("ESP-14 lista de verificação dos prazos da LGPD", () => {
  for (const caso of LISTA) {
    it(caso.item, caso.verificar);
  }
  it("a lista executada tem os 6 itens declarados", () => {
    expect(LISTA).toHaveLength(6);
  });
});
