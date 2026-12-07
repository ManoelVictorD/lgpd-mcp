import { readFileSync } from "node:fs";
import { z } from "zod";

/**
 * Dados da LGPD — JSON versionado, nunca fixo no código.
 *
 * O arquivo `data/lgpd.json` é a ÚNICA fonte de verdade das tools:
 * artigos, prazos, direitos, sanções, bases legais e a linha do tempo.
 * Ele é carregado e validado com Zod na partida do servidor; se estiver
 * ausente ou inválido, o servidor NÃO sobe (falha rápida — dado errado
 * nunca chega ao agente).
 *
 * Atualização: edite `data/lgpd.json`, suba `meta.versao`, rode
 * `npm run data:check` e `npm test`. Ver o README, seção
 * "Como atualizar os dados".
 */

const statusSchema = z.enum(["oficial"]);
const temaArtigoSchema = z.enum([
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
]);
const temaTempoSchema = z.enum(["lei", "anpd", "sancoes", "incidente"]);
const tipoPrazoSchema = z.enum(["dias corridos", "dias úteis", "anos", "não aplicável"]);

/** Data parcial: "2026", "2026-03" ou "2026-02-25". */
const dataParcialSchema = z
  .string()
  .regex(
    /^\d{4}(-\d{2}){0,2}$/,
    "Data deve ser AAAA, AAAA-MM ou AAAA-MM-DD.",
  );

const metaSchema = z.object({
  versao: z.string().min(1),
  atualizado_em: dataParcialSchema,
  proxima_revisao_em: dataParcialSchema,
  proxima_revisao_motivo: z.string().min(1),
  aviso: z.string().min(1),
  fontes_gerais: z.array(z.string().min(1)).min(1),
});

const baseLegalSchema = z.object({
  norma: z.string().min(1),
  data: z.string().min(1),
  descricao: z.string().min(1),
});

const artigoSchema = z.object({
  numero: z.string().regex(/^\d{1,2}(-[A-Z])?$/, "Artigo deve ser número, como '7' ou '55-A'."),
  titulo: z.string().min(1),
  resumo: z.string().min(1),
  temas: z.array(temaArtigoSchema).min(1),
  fonte: z.string().min(1),
});

const prazoSchema = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1),
  prazo: z.string().min(1),
  prazo_tipo: tipoPrazoSchema,
  quem: z.string().min(1),
  contado_a_partir_de: z.string().min(1),
  descricao: z.string().min(1),
  observacao: z.string().min(1),
  base_legal: z.string().min(1),
  fonte: z.string().min(1),
});

const direitoSchema = z.object({
  inciso: z.enum(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]),
  titulo: z.string().min(1),
  explicacao: z.string().min(1),
  como_exercer: z.string().min(1),
  base_legal: z.string().min(1),
  fonte: z.string().min(1),
});

const sancaoItemSchema = z.object({
  inciso: z.enum(["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]),
  nome: z.string().min(1),
  descricao: z.string().min(1),
  valor: z.string().min(1),
  fonte: z.string().min(1),
});

const dosimetriaSchema = z.object({
  regulamento: z.string().min(1),
  classificacao: z
    .array(
      z.object({
        nivel: z.enum(["leve", "média", "grave"]),
        descricao: z.string().min(1),
      }),
    )
    .length(3),
  passos: z.array(z.string().min(1)).length(4),
  criterios_art_52_paragrafo_1: z.array(z.string().min(1)).min(1),
  fonte: z.string().min(1),
});

const sancoesSchema = z.object({
  resumo: z.string().min(1),
  teto_multa: z.string().min(1),
  lista: z.array(sancaoItemSchema).length(9),
  dosimetria: dosimetriaSchema,
  exemplo_recente: z.object({
    caso: z.string().min(1),
    data: dataParcialSchema,
    descricao: z.string().min(1),
    fonte: z.string().min(1),
  }),
  processos_2026: z.string().min(1),
  base_legal: z.string().min(1),
  fonte: z.string().min(1),
});

const baseItemSchema = z.object({
  inciso: z.string().min(1),
  nome: z.string().min(1),
  descricao: z.string().min(1),
  quando_usar: z.string().min(1),
  exemplo: z.string().min(1),
  fonte: z.string().min(1),
});

const basesLegaisSchema = z.object({
  resumo: z.string().min(1),
  artigo_7: z.array(baseItemSchema).length(10),
  artigo_11: z.array(baseItemSchema).length(8),
  regras: z.array(z.string().min(1)).min(1),
  fonte: z.string().min(1),
});

const eventoSchema = z.object({
  id: z.string().min(1),
  data: dataParcialSchema,
  titulo: z.string().min(1),
  descricao: z.string().min(1),
  tema: temaTempoSchema,
  status: statusSchema,
  fonte: z.string().min(1),
});

export const lgpdDataSchema = z.object({
  meta: metaSchema,
  base_legal: z.array(baseLegalSchema).min(1),
  artigos: z.array(artigoSchema).min(1),
  prazos: z.array(prazoSchema).min(1),
  direitos: z.array(direitoSchema).length(9),
  sancoes: sancoesSchema,
  bases_legais: basesLegaisSchema,
  linha_do_tempo: z.array(eventoSchema).min(1),
});

export type LgpdData = z.infer<typeof lgpdDataSchema>;

export const DEFAULT_DATA_PATH = new URL(
  "../data/lgpd.json",
  import.meta.url,
);

let cached: LgpdData | undefined;

/**
 * Carrega e valida o JSON de dados. Falha rápida se o arquivo estiver
 * ausente, malformado ou fora do esquema — dado inválido nunca vira
 * resposta de tool. O erro lançado aqui é de partida do servidor e
 * nunca chega ao chamador da tool (ver A8/A10).
 */
export function loadData(path: URL = DEFAULT_DATA_PATH): LgpdData {
  const raw = readFileSync(path, "utf8");
  const parsed: unknown = JSON.parse(raw) as unknown;
  const result = lgpdDataSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(
      `data/lgpd.json inválido: ${result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ")}`,
    );
  }
  cached = result.data;
  return result.data;
}

export function getData(): LgpdData {
  if (cached === undefined) {
    return loadData();
  }
  return cached;
}

/** Procedência que acompanha TODA resposta de tool: fonte e data. */
export function provenance(): {
  dados_versao: string;
  atualizado_em: string;
  proxima_revisao_em: string;
  aviso: string;
} {
  const { meta } = getData();
  return {
    dados_versao: meta.versao,
    atualizado_em: meta.atualizado_em,
    proxima_revisao_em: meta.proxima_revisao_em,
    aviso: meta.aviso,
  };
}
