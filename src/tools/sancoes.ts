import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * sancoes_e_valores — sanções do art. 52 e a dosimetria.
 *
 * Sem filtro, devolve as 9 sanções, o teto da multa (2% do
 * faturamento, R$ 50 milhões por infração), a metodologia de
 * dosimetria da Resolução CD/ANPD nº 4/2023 e o caso recente. Com
 * `sancao`, devolve só aquela sanção (inciso romano de I a IX ou
 * palavra-chave do nome, ex.: "multa simples").
 *
 * O valor concreto da multa depende do caso (faturamento, grau do
 * dano, agravantes e atenuantes) — este servidor não calcula multa
 * de empresa nenhuma: ele explica o teto e o método.
 */
export const sancoesInputSchema = z.object({
  sancao: z
    .string()
    .min(1)
    .max(80)
    .optional()
    .describe(
      "Sanção: inciso romano ('I' a 'IX') ou palavra-chave do nome, ex.: 'multa simples', 'advertência'.",
    ),
});

const sancaoItemOutputSchema = z.object({
  inciso: z.string(),
  nome: z.string(),
  descricao: z.string(),
  valor: z.string(),
  fonte: z.string(),
});

const dosimetriaOutputSchema = z.object({
  regulamento: z.string(),
  classificacao: z.array(
    z.object({ nivel: z.string(), descricao: z.string() }),
  ),
  passos: z.array(z.string()),
  criterios_art_52_paragrafo_1: z.array(z.string()),
  fonte: z.string(),
});

export const sancoesOutputSchema = z.object({
  resumo: z.string(),
  teto_multa: z.string(),
  sancoes: z.array(sancaoItemOutputSchema),
  total: z.number().int(),
  dosimetria: dosimetriaOutputSchema,
  exemplo_recente: z.object({
    caso: z.string(),
    data: z.string(),
    descricao: z.string(),
    fonte: z.string(),
  }),
  processos_2026: z.string(),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type SancoesInput = z.infer<typeof sancoesInputSchema>;

export function sancoesEValores(input: SancoesInput): Record<string, unknown> {
  const { sancoes } = getData();
  let lista = sancoes.lista;
  if (input.sancao !== undefined) {
    const busca = input.sancao.trim().toUpperCase();
    const porInciso = lista.filter((s) => s.inciso === busca);
    if (porInciso.length > 0) {
      lista = porInciso;
    } else {
      const termo = input.sancao.trim().toLowerCase();
      lista = lista.filter((s) => s.nome.toLowerCase().includes(termo));
      if (lista.length === 0) {
        throw new ToolError(
          "sancao_nao_encontrada",
          "Nenhuma sanção do art. 52 corresponde ao termo buscado. " +
            "Use um inciso de I a IX ou uma palavra do nome (ex.: 'multa simples', 'advertência', 'bloqueio').",
        );
      }
    }
  }
  return {
    resumo: sancoes.resumo,
    teto_multa: sancoes.teto_multa,
    sancoes: lista,
    total: lista.length,
    dosimetria: sancoes.dosimetria,
    exemplo_recente: sancoes.exemplo_recente,
    processos_2026: sancoes.processos_2026,
    fonte: sancoes.fonte,
    ...provenance(),
  };
}

export async function sancoesEValoresHandler(
  args: SancoesInput,
): Promise<CallToolResult> {
  return runTool("sancoes_e_valores", () => sancoesEValores(args));
}
