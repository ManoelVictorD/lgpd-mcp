import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * direitos_do_titular — os 9 direitos do art. 18, explicados.
 *
 * Sem filtro, devolve os 9 direitos com explicação e como exercer
 * cada um. Com `direito`, devolve só aquele (inciso romano de I a IX
 * ou palavra-chave do título, ex.: "portabilidade" ou "acesso").
 */
export const direitosInputSchema = z.object({
  direito: z
    .string()
    .min(1)
    .max(80)
    .optional()
    .describe(
      "Direito do titular: inciso romano ('I' a 'IX') ou palavra-chave do título, ex.: 'portabilidade', 'acesso'.",
    ),
});

const direitoOutputSchema = z.object({
  inciso: z.string(),
  titulo: z.string(),
  explicacao: z.string(),
  como_exercer: z.string(),
  base_legal: z.string(),
  fonte: z.string(),
});

export const direitosOutputSchema = z.object({
  direitos: z.array(direitoOutputSchema),
  total: z.number().int(),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type DireitosInput = z.infer<typeof direitosInputSchema>;

export function direitosDoTitular(input: DireitosInput): Record<string, unknown> {
  const { direitos } = getData();
  let filtrados = direitos;
  if (input.direito !== undefined) {
    const busca = input.direito.trim().toUpperCase();
    const porInciso = direitos.filter((d) => d.inciso === busca);
    if (porInciso.length > 0) {
      filtrados = porInciso;
    } else {
      const termo = input.direito.trim().toLowerCase();
      filtrados = direitos.filter((d) =>
        d.titulo.toLowerCase().includes(termo),
      );
      if (filtrados.length === 0) {
        throw new ToolError(
          "direito_nao_encontrado",
          "Nenhum direito do art. 18 corresponde ao termo buscado. " +
            "Use um inciso de I a IX ou uma palavra do título (ex.: 'portabilidade', 'acesso', 'correção').",
        );
      }
    }
  }
  return {
    direitos: filtrados,
    total: filtrados.length,
    fonte: "Lei nº 13.709/2018, art. 18 (direitos do titular) e art. 19 (prazos de resposta).",
    ...provenance(),
  };
}

export async function direitosDoTitularHandler(
  args: DireitosInput,
): Promise<CallToolResult> {
  return runTool("direitos_do_titular", () => direitosDoTitular(args));
}
