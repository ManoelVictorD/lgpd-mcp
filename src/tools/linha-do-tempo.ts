import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/server";
import { getData, provenance } from "../data.js";
import { runTool, ToolError } from "../tool-handler.js";

/**
 * linha_do_tempo_lgpd — a linha do tempo da LGPD e da ANPD, de 2018
 * (sanção da lei) a 2026 (a ANPD vira agência reguladora).
 *
 * Cada evento carrega a própria fonte e o status. Filtros opcionais:
 * ano, tema e intervalo de datas. Sem filtro, devolve a linha do
 * tempo completa.
 */
/** Data no formato AAAA-MM-DD e válida no calendário (mês 01–12, dia real). */
const dataValidaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "A data deve ser AAAA-MM-DD.")
  .refine(
    (data) => {
      const [ano, mes, dia] = data.split("-").map(Number);
      if (
        ano === undefined ||
        mes === undefined ||
        dia === undefined ||
        mes < 1 ||
        mes > 12 ||
        dia < 1 ||
        dia > 31
      ) {
        return false;
      }
      const parsed = new Date(Date.UTC(ano, mes - 1, dia));
      return (
        parsed.getUTCFullYear() === ano &&
        parsed.getUTCMonth() === mes - 1 &&
        parsed.getUTCDate() === dia
      );
    },
    { error: "A data não é uma data válida do calendário." },
  );

export const linhaDoTempoInputSchema = z.object({
  ano: z
    .number()
    .int("O ano deve ser um número inteiro.")
    .min(2018, "A linha do tempo começa em 2018.")
    .max(2026, "A linha do tempo vai até 2026.")
    .optional(),
  tema: z
    .enum(["lei", "anpd", "sancoes", "incidente"])
    .optional()
    .describe("Tema: lei, anpd, sancoes ou incidente."),
  de: dataValidaSchema.optional(),
  ate: dataValidaSchema.optional(),
});

const eventoOutputSchema = z.object({
  id: z.string(),
  data: z.string(),
  titulo: z.string(),
  descricao: z.string(),
  tema: z.string(),
  status: z.string(),
  fonte: z.string(),
});

export const linhaDoTempoOutputSchema = z.object({
  eventos: z.array(eventoOutputSchema),
  total: z.number().int(),
  fonte: z.string(),
  dados_versao: z.string(),
  atualizado_em: z.string(),
  proxima_revisao_em: z.string(),
  aviso: z.string(),
  marcacao_seguranca: z.string(),
});

export type LinhaDoTempoInput = z.infer<typeof linhaDoTempoInputSchema>;

function normalizaData(data: string): string {
  // "2026" -> "2026-01-01"; "2026-06" -> "2026-06-01"; data cheia, igual.
  const partes = data.split("-");
  if (partes.length === 1) return `${data}-01-01`;
  if (partes.length === 2) return `${data}-01`;
  return data;
}

export function linhaDoTempo(input: LinhaDoTempoInput): Record<string, unknown> {
  if (
    input.de !== undefined &&
    input.ate !== undefined &&
    input.de > input.ate
  ) {
    throw new ToolError(
      "intervalo_invalido",
      "A data inicial (de) não pode ser depois da data final (ate).",
    );
  }
  const { linha_do_tempo } = getData();
  const eventos = linha_do_tempo.filter((e) => {
    if (input.ano !== undefined && !e.data.startsWith(String(input.ano))) {
      return false;
    }
    if (input.tema !== undefined && e.tema !== input.tema) {
      return false;
    }
    const normalizada = normalizaData(e.data);
    if (input.de !== undefined && normalizada < input.de) return false;
    if (input.ate !== undefined && normalizada > input.ate) return false;
    return true;
  });
  return {
    eventos,
    total: eventos.length,
    fonte:
      "Lei nº 13.709/2018 (LGPD); Lei nº 13.853/2019; Decreto nº 10.474/2020; Resoluções CD/ANPD nº 1/2021, nº 2/2022, nº 4/2023 e nº 15/2024; Lei nº 15.352/2026; Lei nº 15.211/2025.",
    ...provenance(),
  };
}

export async function linhaDoTempoHandler(
  args: LinhaDoTempoInput,
): Promise<CallToolResult> {
  return runTool("linha_do_tempo_lgpd", () => linhaDoTempo(args));
}
