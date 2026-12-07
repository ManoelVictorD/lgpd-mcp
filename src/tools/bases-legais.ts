import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * bases_legais — art. 7º (dados comuns) e art. 11 (dados sensíveis).
 *
 * Sem filtro, devolve as 10 bases do art. 7º e as 8 hipóteses do
 * art. 11, com quando usar e exemplo de cada uma, mais as regras de
 * consentimento, interesse legítimo e dados de crianças. Com `tipo`,
 * só um dos artigos; com `base`, só a base pedida (inciso romano ou
 * palavra-chave do nome, ex.: "consentimento", "interesse legítimo").
 *
 * A tool explica as bases — ela não escolhe a base de uma empresa.
 * A escolha da base é decisão de quem trata os dados, documentada
 * no registro das operações (art. 37) e validada com advogado/DPO.
 */
export const basesLegaisInputSchema = z.object({
  tipo: z
    .enum(["comuns", "sensiveis", "todas"])
    .optional()
    .describe("Tipo de base: 'comuns' (art. 7º), 'sensiveis' (art. 11) ou 'todas'."),
  base: z
    .string()
    .min(1)
    .max(80)
    .optional()
    .describe(
      "Base legal: inciso romano ou palavra-chave do nome, ex.: 'consentimento', 'interesse legítimo', 'contrato'.",
    ),
});

const baseItemOutputSchema = z.object({
  inciso: z.string(),
  nome: z.string(),
  descricao: z.string(),
  quando_usar: z.string(),
  exemplo: z.string(),
  fonte: z.string(),
});

export const basesLegaisOutputSchema = z.object({
  resumo: z.string(),
  bases_artigo_7: z.array(baseItemOutputSchema),
  bases_artigo_11: z.array(baseItemOutputSchema),
  total: z.number().int(),
  regras: z.array(z.string()),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type BasesLegaisInput = z.infer<typeof basesLegaisInputSchema>;

export function basesLegais(input: BasesLegaisInput): Record<string, unknown> {
  const { bases_legais } = getData();
  let art7 = bases_legais.artigo_7;
  let art11 = bases_legais.artigo_11;
  if (input.tipo === "comuns") art11 = [];
  if (input.tipo === "sensiveis") art7 = [];
  if (input.base !== undefined) {
    const busca = input.base.trim().toUpperCase();
    const termo = input.base.trim().toLowerCase();
    const filtra = (lista: typeof art7): typeof art7 =>
      lista.filter(
        (b) => b.inciso === busca || b.nome.toLowerCase().includes(termo),
      );
    art7 = filtra(art7);
    art11 = filtra(art11);
    if (art7.length === 0 && art11.length === 0) {
      throw new ToolError(
        "base_nao_encontrada",
        "Nenhuma base legal corresponde ao termo buscado. " +
          "Use um inciso romano ou uma palavra do nome (ex.: 'consentimento', 'contrato', 'interesse legítimo').",
      );
    }
  }
  return {
    resumo: bases_legais.resumo,
    bases_artigo_7: art7,
    bases_artigo_11: art11,
    total: art7.length + art11.length,
    regras: bases_legais.regras,
    fonte: bases_legais.fonte,
    ...provenance(),
  };
}

export async function basesLegaisHandler(
  args: BasesLegaisInput,
): Promise<CallToolResult> {
  return runTool("bases_legais", () => basesLegais(args));
}
