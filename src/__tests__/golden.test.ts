import { describe, expect, it, beforeEach } from "vitest";
import { consultaArtigoHandler } from "../tools/artigo.js";
import { consultaPrazosHandler } from "../tools/prazos.js";
import { direitosDoTitularHandler } from "../tools/direitos.js";
import { sancoesEValoresHandler } from "../tools/sancoes.js";
import { basesLegaisHandler } from "../tools/bases-legais.js";
import { linhaDoTempoHandler } from "../tools/linha-do-tempo.js";
import { resetRateLimits } from "../rate-limit.js";
import { resultJson } from "./helpers.js";

/**
 * Testes dourados: respostas de referência travadas. Se um número, um
 * prazo ou um teto mudar sem que os dados tenham mudado, o teste
 * quebra — e é para quebrar: dado jurídico errado é pior que dado
 * ausente.
 */
describe("respostas douradas (valores travados)", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("art. 19: 15 dias para a declaração completa ao titular", async () => {
    const result = await consultaArtigoHandler({ numero: "19" });
    const json = resultJson(result);
    const artigos = json.artigos as Record<string, unknown>[];
    expect(String(artigos[0]?.resumo)).toMatch(/15 dias/);
    expect(String(artigos[0]?.fonte)).toBe("Lei nº 13.709/2018, art. 19");
  });

  it("prazo do incidente: 3 dias úteis, com o dobro para pequeno porte", async () => {
    const anpd = resultJson(
      await consultaPrazosHandler({ id: "incidente-anpd-3-dias-uteis" }),
    );
    const prazos = anpd.prazos as Record<string, unknown>[];
    expect(prazos[0]?.prazo).toBe("3 dias úteis");
    expect(String(prazos[0]?.observacao)).toMatch(/6 dias úteis/);
    const dobro = resultJson(
      await consultaPrazosHandler({ id: "incidente-pequeno-porte-dobro" }),
    );
    const prazosDobro = dobro.prazos as Record<string, unknown>[];
    expect(prazosDobro[0]?.prazo).toBe("6 dias úteis");
  });

  it("complementação do incidente: 20 dias úteis; registro: 5 anos", async () => {
    const comp = resultJson(
      await consultaPrazosHandler({
        id: "incidente-complementacao-20-dias-uteis",
      }),
    );
    const prazosComp = comp.prazos as Record<string, unknown>[];
    expect(prazosComp[0]?.prazo).toBe("20 dias úteis");
    const reg = resultJson(
      await consultaPrazosHandler({ id: "incidente-registro-5-anos" }),
    );
    const prazosReg = reg.prazos as Record<string, unknown>[];
    expect(prazosReg[0]?.prazo).toBe("5 anos (mínimo)");
  });

  it("direito IX: revogação do consentimento, gratuita e facilitada", async () => {
    const result = await direitosDoTitularHandler({ direito: "IX" });
    const json = resultJson(result);
    const direitos = json.direitos as Record<string, unknown>[];
    expect(direitos[0]?.titulo).toBe("Revogação do consentimento");
    expect(String(direitos[0]?.explicacao)).toMatch(/gratuito e facilitado/);
  });

  it("multa simples: 2% do faturamento, teto de R$ 50 milhões por infração", async () => {
    const result = await sancoesEValoresHandler({ sancao: "II" });
    const json = resultJson(result);
    const sancoes = json.sancoes as Record<string, unknown>[];
    expect(sancoes[0]?.nome).toBe("Multa simples");
    expect(sancoes[0]?.valor).toBe(
      "até 2% do faturamento, teto de R$ 50 milhões por infração",
    );
    expect(json.teto_multa).toBe(
      "2% do faturamento da pessoa jurídica de direito privado, do grupo ou do conglomerado no Brasil no último exercício, excluídos os tributos, limitada a R$ 50 milhões por infração",
    );
  });

  it("dosimetria: Vmulta = Vbase × (1 + Agravantes − Atenuantes)", async () => {
    const result = await sancoesEValoresHandler({});
    const json = resultJson(result);
    const dosimetria = json.dosimetria as Record<string, unknown>;
    const passos = dosimetria.passos as string[];
    expect(passos[2]).toBe(
      "Determinar o valor da multa, aplicando as circunstâncias agravantes e atenuantes: Vmulta = Vbase × (1 + Agravantes − Atenuantes).",
    );
    expect(dosimetria.regulamento).toBe(
      "Resolução CD/ANPD nº 4, de 24 de fevereiro de 2023 (Regulamento de Dosimetria e Aplicação de Sanções Administrativas)",
    );
  });

  it("base IX do art. 7º é o interesse legítimo; base VIII do art. 11 é a prevenção à fraude", async () => {
    const r7 = resultJson(await basesLegaisHandler({ base: "interesse legítimo" }));
    const art7 = r7.bases_artigo_7 as Record<string, unknown>[];
    expect(art7[0]?.inciso).toBe("IX");
    const r11 = resultJson(
      await basesLegaisHandler({ base: "prevenção à fraude" }),
    );
    const art11 = r11.bases_artigo_11 as Record<string, unknown>[];
    expect(art11[0]?.inciso).toBe("VIII");
  });

  it("linha do tempo: 25/02/2026 é a ANPD como agência reguladora", async () => {
    const result = await linhaDoTempoHandler({ ano: 2026 });
    const json = resultJson(result);
    const eventos = json.eventos as Record<string, unknown>[];
    const agencia = eventos.find((e) => e.id === "lei-15352-2026");
    expect(agencia?.data).toBe("2026-02-25");
    expect(agencia?.fonte).toBe("Lei nº 15.352/2026");
    expect(eventos.length).toBe(4);
  });

  it("toda resposta dourada carrega fonte, versão e aviso", async () => {
    const chamadas = [
      consultaArtigoHandler({ numero: "6" }),
      consultaPrazosHandler({}),
      direitosDoTitularHandler({}),
      sancoesEValoresHandler({}),
      basesLegaisHandler({}),
      linhaDoTempoHandler({}),
    ];
    for (const chamada of chamadas) {
      const json = resultJson(await chamada);
      expect(json.fonte).toBeTruthy();
      expect(json.dados_versao).toBe("1.0.0");
      expect(json.atualizado_em).toBe("2026-12-07");
      expect(String(json.aviso)).toMatch(/não consultoria jurídica/i);
    }
  });
});
