import { describe, expect, it } from "vitest";
import { getData, loadData, provenance } from "../data.js";

/**
 * Teste dos dados: o JSON versionado é a única fonte de verdade.
 * Se um campo obrigatório faltar, o servidor não pode responder com
 * fonte e data — por isso cada invariante está testada aqui.
 */
describe("data/lgpd.json", () => {
  const data = loadData();

  it("carrega e valida contra o esquema", () => {
    expect(data.meta.versao).toBe("1.0.0");
    expect(data.meta.atualizado_em).toBe("2026-12-07");
    expect(data.meta.proxima_revisao_em).toBe("2027-01-07");
  });

  it("meta carrega o aviso de não-consultoria jurídica", () => {
    expect(data.meta.aviso).toMatch(/não consultoria jurídica/i);
    expect(data.meta.aviso).toMatch(/advogado|DPO/);
  });

  it("tem 22 artigos, todos com número, título, resumo, temas e fonte", () => {
    expect(data.artigos.length).toBe(22);
    for (const artigo of data.artigos) {
      expect(artigo.numero).toMatch(/^\d{1,2}(-[A-Z])?$/);
      expect(artigo.titulo.length).toBeGreaterThan(3);
      expect(artigo.resumo.length).toBeGreaterThan(50);
      expect(artigo.temas.length).toBeGreaterThanOrEqual(1);
      expect(artigo.fonte).toMatch(/Lei nº 13\.709\/2018/);
    }
    const numeros = data.artigos.map((a) => a.numero);
    expect(new Set(numeros).size).toBe(numeros.length);
  });

  it("o art. 7º e o art. 52 estão no catálogo, com a fonte certa", () => {
    const art7 = data.artigos.find((a) => a.numero === "7");
    expect(art7?.titulo).toMatch(/bases legais/i);
    const art52 = data.artigos.find((a) => a.numero === "52");
    expect(art52?.resumo).toMatch(/R\$ 50 milhões/);
    const art55a = data.artigos.find((a) => a.numero === "55-A");
    expect(art55a?.resumo).toMatch(/15\.352/);
  });

  it("tem 8 prazos, incluindo os 15 dias do titular e os 3 dias úteis do incidente", () => {
    expect(data.prazos.length).toBe(8);
    const titular = data.prazos.find(
      (p) => p.id === "titular-acesso-15-dias",
    );
    expect(titular?.prazo).toBe("15 dias");
    expect(titular?.base_legal).toMatch(/art\. 19, II/);
    const incidente = data.prazos.find(
      (p) => p.id === "incidente-anpd-3-dias-uteis",
    );
    expect(incidente?.prazo).toBe("3 dias úteis");
    expect(incidente?.fonte).toMatch(/Resolução CD\/ANPD nº 15\/2024/);
    for (const prazo of data.prazos) {
      expect(prazo.descricao.length).toBeGreaterThan(30);
      expect(prazo.fonte.length).toBeGreaterThan(5);
    }
  });

  it("tem os 9 direitos do art. 18, incisos I a IX, sem repetição", () => {
    expect(data.direitos.length).toBe(9);
    expect(data.direitos.map((d) => d.inciso)).toEqual([
      "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX",
    ]);
    for (const direito of data.direitos) {
      expect(direito.explicacao.length).toBeGreaterThan(50);
      expect(direito.como_exercer.length).toBeGreaterThan(20);
      expect(direito.fonte).toMatch(/art\. 18/);
    }
    const portabilidade = data.direitos.find((d) => d.inciso === "V");
    expect(portabilidade?.titulo).toMatch(/Portabilidade/);
  });

  it("tem as 9 sanções do art. 52, com o teto de R$ 50 milhões", () => {
    expect(data.sancoes.lista.length).toBe(9);
    expect(data.sancoes.lista.map((s) => s.inciso)).toEqual([
      "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX",
    ]);
    const multa = data.sancoes.lista.find((s) => s.inciso === "II");
    expect(multa?.valor).toMatch(/2% do faturamento/);
    expect(multa?.valor).toMatch(/R\$ 50 milhões/);
    expect(data.sancoes.teto_multa).toMatch(/R\$ 50 milhões/);
  });

  it("a dosimetria tem 3 níveis, 4 passos e os critérios do art. 52, § 1º", () => {
    expect(data.sancoes.dosimetria.classificacao.map((c) => c.nivel)).toEqual([
      "leve", "média", "grave",
    ]);
    expect(data.sancoes.dosimetria.passos.length).toBe(4);
    expect(data.sancoes.dosimetria.passos[2]).toMatch(/Vmulta/);
    expect(
      data.sancoes.dosimetria.criterios_art_52_paragrafo_1.length,
    ).toBeGreaterThanOrEqual(8);
    expect(data.sancoes.exemplo_recente.caso).toMatch(/TikTok/);
    expect(data.sancoes.exemplo_recente.descricao).toMatch(/153,7/);
  });

  it("tem as 10 bases do art. 7º e as 8 hipóteses do art. 11", () => {
    expect(data.bases_legais.artigo_7.length).toBe(10);
    expect(data.bases_legais.artigo_11.length).toBe(8);
    expect(data.bases_legais.artigo_7.map((b) => b.inciso)).toEqual([
      "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
    ]);
    const interesse = data.bases_legais.artigo_7.find((b) => b.inciso === "IX");
    expect(interesse?.nome).toMatch(/Interesse legítimo/);
    const fraude = data.bases_legais.artigo_11.find((b) => b.inciso === "VIII");
    expect(fraude?.nome).toMatch(/fraude/);
    for (const base of [
      ...data.bases_legais.artigo_7,
      ...data.bases_legais.artigo_11,
    ]) {
      expect(base.quando_usar.length).toBeGreaterThan(20);
      expect(base.exemplo.length).toBeGreaterThan(20);
    }
    expect(data.bases_legais.regras.length).toBeGreaterThanOrEqual(4);
  });

  it("tem 13 eventos na linha do tempo, de 2018 a 2026", () => {
    expect(data.linha_do_tempo.length).toBe(13);
    expect(data.linha_do_tempo[0]?.data).toBe("2018-08-14");
    const agencia = data.linha_do_tempo.find(
      (e) => e.id === "lei-15352-2026",
    );
    expect(agencia?.data).toBe("2026-02-25");
    expect(agencia?.descricao).toMatch(/autarquia de natureza especial/);
    for (const evento of data.linha_do_tempo) {
      expect(evento.fonte.length).toBeGreaterThan(5);
      expect(evento.descricao.length).toBeGreaterThan(30);
    }
  });

  it("provenance() devolve versão, datas e aviso em toda resposta", () => {
    const prov = provenance();
    expect(prov.dados_versao).toBe("1.0.0");
    expect(prov.atualizado_em).toBe("2026-12-07");
    expect(prov.proxima_revisao_em).toBe("2027-01-07");
    expect(prov.aviso).toMatch(/não consultoria jurídica/i);
  });

  it("getData() retorna o mesmo objeto carregado (cache)", () => {
    expect(getData()).toBe(data);
  });
});
