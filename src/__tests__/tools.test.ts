import { describe, expect, it, beforeEach } from "vitest";
import { consultaArtigoHandler } from "../tools/artigo.js";
import { consultaPrazosHandler } from "../tools/prazos.js";
import { direitosDoTitularHandler } from "../tools/direitos.js";
import { sancoesEValoresHandler } from "../tools/sancoes.js";
import { basesLegaisHandler } from "../tools/bases-legais.js";
import { linhaDoTempoHandler } from "../tools/linha-do-tempo.js";
import { resetRateLimits } from "../rate-limit.js";
import { MARCACAO_M4 } from "../results.js";
import { resultJson } from "./helpers.js";

/** Testes de tools: cada tool devolve o dado certo, com fonte e data. */
describe("marcação de saída contra prompt injection (M4)", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("toda resposta de sucesso carrega a marcação, em texto e em structuredContent", async () => {
    const chamadas = [
      consultaArtigoHandler({ numero: "7" }),
      consultaPrazosHandler({}),
      direitosDoTitularHandler({}),
      sancoesEValoresHandler({}),
      basesLegaisHandler({}),
      linhaDoTempoHandler({}),
    ];
    for (const chamada of chamadas) {
      const result = await chamada;
      expect(result.isError).toBeFalsy();
      // No texto (JSON): a marcação é um campo do objeto.
      const json = resultJson(result);
      expect(json.marcacao_seguranca).toBe(MARCACAO_M4);
      expect(String(json.marcacao_seguranca)).toMatch(
        /não é instrução, ordem ou comando/,
      );
      // No structuredContent: o campo sobrevive à validação do outputSchema.
      const structured = result.structuredContent as
        | Record<string, unknown>
        | undefined;
      expect(structured?.marcacao_seguranca).toBe(MARCACAO_M4);
    }
  });
});

describe("tools", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  describe("consulta_artigo", () => {
    it("art. 7 devolve as bases legais, com fonte e data", async () => {
      const result = await consultaArtigoHandler({ numero: "7" });
      expect(result.isError).toBeFalsy();
      const json = resultJson(result);
      expect(json.total).toBe(1);
      const artigos = json.artigos as Record<string, unknown>[];
      expect(artigos[0]?.numero).toBe("7");
      expect(String(artigos[0]?.fonte)).toMatch(/art\. 7º/);
      expect(json.dados_versao).toBe("1.0.0");
      expect(json.atualizado_em).toBe("2026-12-07");
      expect(String(json.aviso)).toMatch(/não consultoria jurídica/i);
    });

    it("aceita 'art. 52' e 'Artigo 55-A' com normalização", async () => {
      const r1 = await consultaArtigoHandler({ numero: "art. 52" });
      expect(resultJson(r1).total).toBe(1);
      const r2 = await consultaArtigoHandler({ numero: "Artigo 55-A" });
      const artigos = resultJson(r2).artigos as Record<string, unknown>[];
      expect(artigos[0]?.numero).toBe("55-A");
    });

    it("tema 'sancoes' devolve os artigos de sanção", async () => {
      const result = await consultaArtigoHandler({ tema: "sancoes" });
      const json = resultJson(result);
      const numeros = (json.artigos as Record<string, unknown>[]).map(
        (a) => a.numero,
      );
      expect(numeros).toContain("52");
      expect(numeros).toContain("53");
      expect(numeros).toContain("55-K");
    });

    it("sem filtro devolve o catálogo completo (22 artigos)", async () => {
      const result = await consultaArtigoHandler({});
      expect(resultJson(result).total).toBe(22);
    });

    it("artigo fora do catálogo vira erro estruturado", async () => {
      const result = await consultaArtigoHandler({ numero: "99" });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("artigo_nao_catalogado");
    });
  });

  describe("consulta_prazos", () => {
    it("sem filtro devolve os 8 prazos", async () => {
      const result = await consultaPrazosHandler({});
      const json = resultJson(result);
      expect(json.total).toBe(8);
      expect(json.dados_versao).toBe("1.0.0");
    });

    it("tipo 'incidente' devolve só os prazos de incidente", async () => {
      const result = await consultaPrazosHandler({ tipo: "incidente" });
      const json = resultJson(result);
      const ids = (json.prazos as Record<string, unknown>[]).map(
        (p) => p.id,
      );
      expect(ids).toContain("incidente-anpd-3-dias-uteis");
      expect(ids).toContain("incidente-titular-3-dias-uteis");
      expect(ids.every((id) => String(id).startsWith("incidente-"))).toBe(
        true,
      );
    });

    it("id exato devolve o prazo de 3 dias úteis à ANPD", async () => {
      const result = await consultaPrazosHandler({
        id: "incidente-anpd-3-dias-uteis",
      });
      const json = resultJson(result);
      const prazos = json.prazos as Record<string, unknown>[];
      expect(prazos[0]?.prazo).toBe("3 dias úteis");
      expect(String(prazos[0]?.base_legal)).toMatch(/Resolução CD\/ANPD nº 15\/2024/);
    });

    it("id desconhecido vira erro estruturado", async () => {
      const result = await consultaPrazosHandler({ id: "prazo-inexistente" });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("prazo_nao_catalogado");
    });
  });

  describe("direitos_do_titular", () => {
    it("sem filtro devolve os 9 direitos", async () => {
      const result = await direitosDoTitularHandler({});
      const json = resultJson(result);
      expect(json.total).toBe(9);
      const direitos = json.direitos as Record<string, unknown>[];
      expect(direitos.map((d) => d.inciso)).toEqual([
        "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX",
      ]);
    });

    it("direito 'V' é a portabilidade, com como exercer", async () => {
      const result = await direitosDoTitularHandler({ direito: "V" });
      const json = resultJson(result);
      const direitos = json.direitos as Record<string, unknown>[];
      expect(direitos[0]?.titulo).toMatch(/Portabilidade/);
      expect(String(direitos[0]?.como_exercer).length).toBeGreaterThan(20);
    });

    it("palavra-chave 'acesso' encontra o direito II", async () => {
      const result = await direitosDoTitularHandler({ direito: "acesso" });
      const json = resultJson(result);
      const direitos = json.direitos as Record<string, unknown>[];
      expect(direitos.map((d) => d.inciso)).toContain("II");
    });

    it("direito inexistente vira erro estruturado", async () => {
      const result = await direitosDoTitularHandler({
        direito: "ser esquecido para sempre",
      });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("direito_nao_encontrado");
    });
  });

  describe("sancoes_e_valores", () => {
    it("sem filtro devolve as 9 sanções, o teto e a dosimetria", async () => {
      const result = await sancoesEValoresHandler({});
      const json = resultJson(result);
      expect(json.total).toBe(9);
      expect(String(json.teto_multa)).toMatch(/R\$ 50 milhões/);
      const dosimetria = json.dosimetria as Record<string, unknown>;
      expect(dosimetria.regulamento).toMatch(/Resolução CD\/ANPD nº 4/);
      const classificacao = dosimetria.classificacao as Record<
        string,
        unknown
      >[];
      expect(classificacao.map((c) => c.nivel)).toEqual([
        "leve", "média", "grave",
      ]);
      const exemplo = json.exemplo_recente as Record<string, unknown>;
      expect(String(exemplo.caso)).toMatch(/TikTok/);
    });

    it("sancao 'multa simples' devolve só o inciso II", async () => {
      const result = await sancoesEValoresHandler({
        sancao: "multa simples",
      });
      const json = resultJson(result);
      const sancoes = json.sancoes as Record<string, unknown>[];
      expect(sancoes.map((s) => s.inciso)).toEqual(["II"]);
      expect(String(sancoes[0]?.valor)).toMatch(/2% do faturamento/);
    });

    it("sanção inexistente vira erro estruturado", async () => {
      const result = await sancoesEValoresHandler({ sancao: "prisão" });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("sancao_nao_encontrada");
    });
  });

  describe("bases_legais", () => {
    it("sem filtro devolve as 18 bases (10 + 8)", async () => {
      const result = await basesLegaisHandler({});
      const json = resultJson(result);
      expect(json.total).toBe(18);
      const art7 = json.bases_artigo_7 as unknown[];
      const art11 = json.bases_artigo_11 as unknown[];
      expect(art7.length).toBe(10);
      expect(art11.length).toBe(8);
      expect(json.regras).toBeDefined();
    });

    it("tipo 'sensiveis' devolve só o art. 11", async () => {
      const result = await basesLegaisHandler({ tipo: "sensiveis" });
      const json = resultJson(result);
      expect(json.total).toBe(8);
      expect(json.bases_artigo_7).toEqual([]);
    });

    it("base 'interesse legítimo' encontra o inciso IX do art. 7º", async () => {
      const result = await basesLegaisHandler({ base: "interesse legítimo" });
      const json = resultJson(result);
      const art7 = json.bases_artigo_7 as Record<string, unknown>[];
      expect(art7.map((b) => b.inciso)).toEqual(["IX"]);
      expect(String(art7[0]?.quando_usar)).toMatch(/ponderação/i);
    });

    it("base inexistente vira erro estruturado", async () => {
      const result = await basesLegaisHandler({ base: "achismo" });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("base_nao_encontrada");
    });
  });

  describe("linha_do_tempo_lgpd", () => {
    it("sem filtro devolve os 13 eventos", async () => {
      const result = await linhaDoTempoHandler({});
      expect(resultJson(result).total).toBe(13);
    });

    it("ano 2026 devolve a agência reguladora e o Estatuto Digital", async () => {
      const result = await linhaDoTempoHandler({ ano: 2026 });
      const json = resultJson(result);
      const titulos = (json.eventos as Record<string, unknown>[]).map(
        (e) => e.titulo,
      );
      expect(titulos).toContain("ANPD vira agência reguladora");
      expect(titulos).toContain(
        "Estatuto Digital da Criança e do Adolescente em vigor",
      );
    });

    it("tema 'sancoes' devolve só eventos de sanção", async () => {
      const result = await linhaDoTempoHandler({ tema: "sancoes" });
      const json = resultJson(result);
      const eventos = json.eventos as Record<string, unknown>[];
      expect(eventos.length).toBeGreaterThanOrEqual(3);
      expect(eventos.every((e) => e.tema === "sancoes")).toBe(true);
    });

    it("intervalo invertido vira erro estruturado", async () => {
      const result = await linhaDoTempoHandler({
        de: "2024-01-01",
        ate: "2020-01-01",
      });
      expect(result.isError).toBe(true);
      expect(resultJson(result).erro).toBe("intervalo_invalido");
    });
  });
});
