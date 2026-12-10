// fuzz-artigo.ts — fuzzing da tool consulta_artigo do MCP (A46, baseline v2.9).
//
// Entrada NÃO CONFIÁVEL: qualquer argumento JSON que um agente externo envia
// à tool `consulta_artigo`. A propriedade prova que:
//  - o schema de entrada nunca lança exceção ao validar QUALQUER valor JSON;
//  - `consultaArtigo` só falha com o erro documentado (`ToolError` — artigo
//    fora do catálogo ou tema sem artigos) e nunca com outro erro;
//  - o handler (que envolve `runTool`) nunca rejeita e sempre devolve um
//    resultado MCP com conteúdo estruturado.
// Erros de validação documentados: argumento fora do formato devolve
// `success === false`; artigo/tema desconhecido devolve `ToolError` com
// código e detalhe seguros — nunca exceção inesperada.
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  artigoInputSchema,
  consultaArtigo,
  consultaArtigoHandler,
  normalizaNumeroArtigo,
} from "../src/tools/artigo.js";
import { ToolError } from "../src/tool-handler.js";

const RUNS = Number(
  (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env?.["FUZZ_RUNS"] ?? 1000,
);

describe("fuzzing da tool consulta_artigo (A46)", () => {
  it("schema de entrada nunca lança e consulta só falha com ToolError", () => {
    fc.assert(
      fc.property(fc.jsonValue(), (raw) => {
        const parsed = artigoInputSchema.safeParse(raw);
        expect(typeof parsed.success).toBe("boolean");
        if (!parsed.success) return;
        try {
          const out = consultaArtigo(parsed.data);
          expect(Array.isArray(out["artigos"])).toBe(true);
          expect(typeof out["total"]).toBe("number");
        } catch (error) {
          expect(error).toBeInstanceOf(ToolError);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it("handler nunca rejeita e sempre devolve conteúdo estruturado", async () => {
    await fc.assert(
      fc.asyncProperty(fc.jsonValue(), async (raw) => {
        const parsed = artigoInputSchema.safeParse(raw);
        if (!parsed.success) return;
        const result = await consultaArtigoHandler(parsed.data);
        expect(Array.isArray(result.content)).toBe(true);
        expect(result.content.length).toBeGreaterThanOrEqual(1);
      }),
      { numRuns: RUNS },
    );
  });

  it("normalização do número do artigo nunca lança", () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const normalized = normalizaNumeroArtigo(value);
        expect(typeof normalized).toBe("string");
        expect(normalized).toBe(normalized.trim());
        expect(normalized).toBe(normalized.toUpperCase());
      }),
      { numRuns: RUNS },
    );
  });
});
