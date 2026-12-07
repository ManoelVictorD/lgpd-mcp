import { describe, expect, it, beforeEach } from "vitest";
import { artigoInputSchema, normalizaNumeroArtigo } from "../tools/artigo.js";
import { prazosInputSchema } from "../tools/prazos.js";
import { direitosInputSchema } from "../tools/direitos.js";
import { sancoesInputSchema } from "../tools/sancoes.js";
import { basesLegaisInputSchema } from "../tools/bases-legais.js";
import { linhaDoTempoInputSchema } from "../tools/linha-do-tempo.js";
import { consultaArtigoHandler } from "../tools/artigo.js";
import { resetRateLimits } from "../rate-limit.js";
import { resultJson } from "./helpers.js";

/**
 * Teste adversário (A21, em escala de unitário): entradas malformadas,
 * hostis e absurdas. O sistema deve REJEITAR com erro estruturado —
 * nunca quebrar, nunca executar nada e nunca vazar detalhe interno.
 * Nenhuma tool escreve, lê arquivo ou executa comando: a entrada só
 * vira filtro de um JSON estático validado.
 */
describe("validação de entrada (M1/A9)", () => {
  it("ano como string, ano fora da faixa e ano absurdo são rejeitados", () => {
    expect(linhaDoTempoInputSchema.safeParse({ ano: "2026" }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ano: 2017 }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ano: 2027 }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ano: 99999 }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ano: 2026.5 }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ano: null }).success).toBe(false);
  });

  it("tema, datas e tipos errados são rejeitados", () => {
    expect(linhaDoTempoInputSchema.safeParse({ tema: "x" }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ de: "2026-13-45" }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ de: 20260101 }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ ate: "ontem" }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse([]).success).toBe(false);
    expect(prazosInputSchema.safeParse({ tipo: "fiscal" }).success).toBe(false);
    expect(basesLegaisInputSchema.safeParse({ tipo: "todas-erradas" }).success).toBe(false);
  });

  it("strings gigantes e payloads de injeção são rejeitados nos esquemas", () => {
    const gigante = "x".repeat(100_000);
    expect(linhaDoTempoInputSchema.safeParse({ tema: gigante }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ tema: "__proto__" }).success).toBe(false);
    expect(linhaDoTempoInputSchema.safeParse({ tema: "<script>alert(1)</script>" }).success).toBe(false);
    expect(artigoInputSchema.safeParse({ numero: "'; DROP TABLE artigos; --" }).success).toBe(false);
    expect(artigoInputSchema.safeParse({ numero: gigante }).success).toBe(false);
    expect(direitosInputSchema.safeParse({ direito: "../../etc/passwd" }).success).toBe(true); // passa no esquema, mas vira filtro sem resultado — nunca executa
    expect(sancoesInputSchema.safeParse({ sancao: "constructor" }).success).toBe(true); // idem: filtro inofensivo
    expect(basesLegaisInputSchema.safeParse({ base: "<img src=x onerror=alert(1)>" }).success).toBe(true); // idem
  });

  it("entrada hostil vira filtro sem resultado — nunca execução nem vazamento", async () => {
    const r1 = await consultaArtigoHandler({ numero: "'; DROP TABLE artigos; --" });
    expect(r1.isError).toBe(true);
    expect(resultJson(r1).erro).toBe("artigo_nao_catalogado");
    const texto = JSON.stringify(resultJson(r1));
    expect(texto).not.toMatch(/DROP TABLE/);
  });

  it("normalização do número do artigo não aceita injeção", () => {
    expect(normalizaNumeroArtigo("art. 7º")).toBe("7");
    expect(normalizaNumeroArtigo("Artigo 55-A.")).toBe("55-A");
    expect(normalizaNumeroArtigo("  18 ")).toBe("18");
    expect(normalizaNumeroArtigo("7; rm -rf /")).toBe("7; RM -RF /");
  });
});

describe("erro sem vazar informação (A8)", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("erro de tool não contém stack trace nem caminho interno", async () => {
    const result = await consultaArtigoHandler({ numero: "99" });
    expect(result.isError).toBe(true);
    const json = resultJson(result);
    expect(json.erro).toBe("artigo_nao_catalogado");
    const texto = JSON.stringify(json);
    expect(texto).not.toMatch(/node:internal/);
    expect(texto).not.toMatch(/\/home\//);
    expect(texto).not.toMatch(/\bat \w+ \(/);
    expect(texto).not.toMatch(/Error:/);
  });

  it("handler válido não é erro e não vaza nada", async () => {
    const result = await consultaArtigoHandler({ numero: "18" });
    expect(result.isError).toBeFalsy();
    const texto = JSON.stringify(resultJson(result));
    expect(texto).not.toMatch(/\/home\//);
  });
});

describe("rate limiting por tool (M2)", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("a 121ª chamada em 1 minuto é barrada com limite_excedido", async () => {
    let ultimo = await consultaArtigoHandler({ numero: "7" });
    for (let i = 1; i < 121; i++) {
      ultimo = await consultaArtigoHandler({ numero: "7" });
    }
    expect(ultimo.isError).toBe(true);
    expect(resultJson(ultimo).erro).toBe("limite_excedido");
    resetRateLimits();
    const depois = await consultaArtigoHandler({ numero: "7" });
    expect(depois.isError).toBeFalsy();
  }, 30_000);
});
