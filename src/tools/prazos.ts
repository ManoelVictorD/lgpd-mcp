import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * consulta_prazos — prazos da LGPD e da ANPD.
 *
 * Os dois prazos que mais geram multa por desconhecimento: 15 dias
 * para responder ao titular (art. 19, II) e 3 dias úteis para comunicar
 * incidente à ANPD e aos titulares (Resolução CD/ANPD nº 15/2024).
 * Sem filtro, devolve todos os prazos; com `tipo`, só os daquele
 * grupo; com `id`, o prazo exato.
 */
export const prazosInputSchema = z.object({
  tipo: z
    .enum(["titular", "incidente", "todos"])
    .optional()
    .describe("Grupo de prazos: 'titular', 'incidente' ou 'todos'."),
  id: z
    .string()
    .min(1)
    .max(80)
    .optional()
    .describe("Identificador do prazo, ex.: 'incidente-anpd-3-dias-uteis'."),
});

const prazoOutputSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  prazo: z.string(),
  prazo_tipo: z.string(),
  quem: z.string(),
  contado_a_partir_de: z.string(),
  descricao: z.string(),
  observacao: z.string(),
  base_legal: z.string(),
  fonte: z.string(),
});

export const prazosOutputSchema = z.object({
  prazos: z.array(prazoOutputSchema),
  total: z.number().int(),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type PrazosInput = z.infer<typeof prazosInputSchema>;

const TIPOS: Record<string, (id: string) => boolean> = {
  titular: (id) => id.startsWith("titular-") || id.startsWith("decisao-"),
  incidente: (id) => id.startsWith("incidente-"),
  todos: () => true,
};

export function consultaPrazos(input: PrazosInput): Record<string, unknown> {
  const { prazos } = getData();
  let filtrados = prazos;
  if (input.id !== undefined) {
    filtrados = prazos.filter((p) => p.id === input.id);
    if (filtrados.length === 0) {
      throw new ToolError(
        "prazo_nao_catalogado",
        "O prazo solicitado não está catalogado. " +
          `Prazos disponíveis: ${prazos.map((p) => p.id).join(", ")}.`,
      );
    }
  }
  if (input.tipo !== undefined) {
    const filtro = TIPOS[input.tipo];
    filtrados = filtrados.filter((p) => filtro?.(p.id) ?? false);
  }
  return {
    prazos: filtrados,
    total: filtrados.length,
    fonte: "Lei nº 13.709/2018 (LGPD) e Resolução CD/ANPD nº 15/2024 (comunicação de incidente de segurança).",
    ...provenance(),
  };
}

export async function consultaPrazosHandler(
  args: PrazosInput,
): Promise<CallToolResult> {
  return runTool("consulta_prazos", () => consultaPrazos(args));
}
