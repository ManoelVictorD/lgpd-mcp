#!/usr/bin/env node
import { loadData } from "./data.js";

/**
 * Script de verificação/atualização dos dados (`npm run data:check`).
 *
 * 1. Carrega `data/lgpd.json` e valida contra o esquema (falha se
 *    inválido — nada de dado quebrado indo para o servidor).
 * 2. Mostra versão, data de atualização e próxima revisão, e AVISA se
 *    os dados passaram da data de revisão (o servidor continua
 *    funcionando, mas o aviso aparece aqui e no README).
 *
 * Como atualizar os dados: edite `data/lgpd.json` (nunca o código),
 * suba `meta.versao`, ajuste `atualizado_em` e `proxima_revisao_em`,
 * rode `npm run data:check` e `npm test`. Ver README, seção
 * "Como atualizar os dados".
 */
function main(): void {
  const data = loadData();
  const { meta } = data;
  const hoje = new Date().toISOString().slice(0, 10);
  const vencido = meta.proxima_revisao_em < hoje;
  console.error(`[lgpd-mcp] dados v${meta.versao}`);
  console.error(`[lgpd-mcp] atualizado em: ${meta.atualizado_em}`);
  console.error(`[lgpd-mcp] próxima revisão: ${meta.proxima_revisao_em}`);
  console.error(
    `[lgpd-mcp] artigos: ${String(data.artigos.length)} · ` +
      `prazos: ${String(data.prazos.length)} · ` +
      `direitos: ${String(data.direitos.length)} · ` +
      `sanções: ${String(data.sancoes.lista.length)} · ` +
      `bases art. 7º: ${String(data.bases_legais.artigo_7.length)} · ` +
      `bases art. 11: ${String(data.bases_legais.artigo_11.length)} · ` +
      `eventos: ${String(data.linha_do_tempo.length)}`,
  );
  if (vencido) {
    console.error(
      `[lgpd-mcp] AVISO: os dados passaram da data de revisão ` +
        `(${meta.proxima_revisao_em}). Motivo: ${meta.proxima_revisao_motivo}`,
    );
  } else {
    console.error("[lgpd-mcp] dados dentro do prazo de revisão.");
  }
}

main();
