import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * consulta_artigo — consulta de artigo da LGPD por número ou tema.
 *
 * Sem `numero` e sem `tema`, devolve o catálogo completo dos artigos
 * (número, título, temas e fonte). Com `numero`, devolve o artigo
 * exato; com `tema`, os artigos daquele tema. Artigo fora do catálogo
 * devolve erro estruturado com a lista dos artigos disponíveis — sem
 * inventar conteúdo de artigo que não está nos dados.
 *
 * O `numero` aceita "7", "art. 7", "Artigo 7º" e "55-A": a normalização
 * tira o prefixo e o sufixo de ordinal antes de validar.
 */
export const artigoInputSchema = z.object({
  numero: z
    .string()
    .min(1)
    .max(20)
    .optional()
    .describe("Número do artigo: '7', '18', '52' ou '55-A'."),
  tema: z
    .enum([
      "definicoes",
      "conceitos",
      "principios",
      "bases-legais",
      "dados-sensiveis",
      "criancas",
      "direitos",
      "eliminacao",
      "retencao",
      "prazos",
      "ia",
      "poder-publico",
      "transferencia-internacional",
      "governanca",
      "responsabilidade",
      "encarregado",
      "seguranca",
      "incidente",
      "boas-praticas",
      "sancoes",
      "anpd",
      "2026",
    ])
    .optional()
    .describe("Tema do artigo, ex.: 'direitos', 'sancoes', 'anpd'."),
});

const artigoOutputSchema = z.object({
  numero: z.string(),
  titulo: z.string(),
  resumo: z.string(),
  temas: z.array(z.string()),
  fonte: z.string(),
});

export const artigoOutputSchemaTop = z.object({
  artigos: z.array(artigoOutputSchema),
  total: z.number().int(),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type ArtigoInput = z.infer<typeof artigoInputSchema>;

/** "art. 7º" -> "7"; "Artigo 55-A" -> "55-A". */
export function normalizaNumeroArtigo(numero: string): string {
  return numero
    .trim()
    .replace(/^(artigo|art\.?)\s*/i, "")
    .replace(/[ºª.]$/u, "")
    .trim()
    .toUpperCase();
}

export function consultaArtigo(input: ArtigoInput): Record<string, unknown> {
  const { artigos } = getData();
  let filtrados = artigos;
  if (input.numero !== undefined) {
    const normalizado = normalizaNumeroArtigo(input.numero);
    filtrados = artigos.filter((a) => a.numero === normalizado);
    if (filtrados.length === 0) {
      throw new ToolError(
        "artigo_nao_catalogado",
        "O artigo solicitado não está no catálogo deste servidor. " +
          `Artigos disponíveis: ${artigos.map((a) => a.numero).join(", ")}. ` +
          "Consulte o texto integral da Lei nº 13.709/2018 no Planalto.",
      );
    }
  }
  if (input.tema !== undefined) {
    filtrados = filtrados.filter((a) => a.temas.includes(input.tema as never));
    if (filtrados.length === 0) {
      throw new ToolError(
        "tema_sem_artigos",
        `Nenhum artigo catalogado com o tema '${input.tema}'.`,
      );
    }
  }
  return {
    artigos: filtrados,
    total: filtrados.length,
    fonte: "Lei nº 13.709/2018 (LGPD) — texto consolidado, com as alterações da Lei nº 15.352/2026.",
    ...provenance(),
  };
}

export async function consultaArtigoHandler(
  args: ArtigoInput,
): Promise<CallToolResult> {
  return runTool("consulta_artigo", () => consultaArtigo(args));
}
