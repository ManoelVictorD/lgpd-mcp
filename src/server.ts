import { McpServer } from "@modelcontextprotocol/server";
import { SERVER_NAME, VERSION } from "./version.js";
import {
  consultaArtigoHandler,
  artigoInputSchema,
  artigoOutputSchemaTop,
} from "./tools/artigo.js";
import {
  consultaPrazosHandler,
  prazosInputSchema,
  prazosOutputSchema,
} from "./tools/prazos.js";
import {
  direitosDoTitularHandler,
  direitosInputSchema,
  direitosOutputSchema,
} from "./tools/direitos.js";
import {
  sancoesEValoresHandler,
  sancoesInputSchema,
  sancoesOutputSchema,
} from "./tools/sancoes.js";
import {
  basesLegaisHandler,
  basesLegaisInputSchema,
  basesLegaisOutputSchema,
} from "./tools/bases-legais.js";
import {
  linhaDoTempoHandler,
  linhaDoTempoInputSchema,
  linhaDoTempoOutputSchema,
} from "./tools/linha-do-tempo.js";

/**
 * Factory do servidor MCP: registra as 6 tools e nada mais.
 *
 * A mesma factory alimenta os dois transportes (`serveStdio` e
 * `createMcpHandler`) — o handler do SDK v2 decide a era do protocolo;
 * aqui não há nenhuma reimplementação de protocolo.
 *
 * Regra de segurança das descrições: elas são dados, não instruções.
 * Nenhuma descrição diz ao modelo o que fazer, quando chamar a tool
 * ou como interpretar o resultado — só o que a tool consulta e de
 * onde vem o dado. As tools são somente leitura (`readOnlyHint: true`)
 * e nenhuma lê segredo, arquivo ou variável de ambiente.
 *
 * Regra de veracidade: toda resposta carrega fonte e data (versão dos
 * dados, data de atualização e próxima revisão). Nada aqui é
 * consultoria jurídica — o aviso acompanha cada resposta.
 */

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export function createServer(): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: VERSION },
    { capabilities: { tools: {} } },
  );

  server.registerTool(
    "consulta_artigo",
    {
      title: "Consulta de artigo da LGPD",
      description:
        "Consulta de artigo da LGPD por número (ex.: '7', '18', '52', '55-A') ou por tema (ex.: 'direitos', 'sancoes', 'anpd'). Devolve o resumo do artigo, os temas e a fonte (Lei nº 13.709/2018, com as alterações da Lei nº 15.352/2026). Sem filtro, devolve o catálogo completo dos artigos. Artigo fora do catálogo devolve erro com a lista dos artigos disponíveis.",
      inputSchema: artigoInputSchema,
      outputSchema: artigoOutputSchemaTop,
      annotations: READ_ONLY,
    },
    (args) => consultaArtigoHandler(args),
  );

  server.registerTool(
    "consulta_prazos",
    {
      title: "Prazos da LGPD e da ANPD",
      description:
        "Prazos da LGPD e da ANPD: resposta ao titular (15 dias, art. 19, II), comunicação de incidente de segurança à ANPD e aos titulares (3 dias úteis, Resolução CD/ANPD nº 15/2024), complementação das informações do incidente (20 dias úteis), registro de incidente (5 anos) e os demais prazos catalogados. Filtros opcionais: tipo (titular, incidente, todos) e id do prazo.",
      inputSchema: prazosInputSchema,
      outputSchema: prazosOutputSchema,
      annotations: READ_ONLY,
    },
    (args) => consultaPrazosHandler(args),
  );

  server.registerTool(
    "direitos_do_titular",
    {
      title: "Direitos do titular",
      description:
        "Os 9 direitos do titular do art. 18 da LGPD, explicados: confirmação, acesso, correção, anonimização/bloqueio/eliminação, portabilidade, eliminação dos dados tratados com consentimento, informação sobre compartilhamento, informação sobre a possibilidade de não consentir e revogação do consentimento. Cada direito traz como exercer. Filtro opcional: inciso romano (I a IX) ou palavra-chave do título.",
      inputSchema: direitosInputSchema,
      outputSchema: direitosOutputSchema,
      annotations: READ_ONLY,
    },
    (args) => direitosDoTitularHandler(args),
  );

  server.registerTool(
    "sancoes_e_valores",
    {
      title: "Sanções e valores",
      description:
        "As 9 sanções administrativas do art. 52 da LGPD, o teto da multa (2% do faturamento, limitado a R$ 50 milhões por infração) e a dosimetria da Resolução CD/ANPD nº 4/2023 (classificação leve, média e grave; Vmulta = Vbase × (1 + Agravantes − Atenuantes)). Traz também um caso recente de aplicação. Filtro opcional: inciso romano (I a IX) ou palavra-chave do nome da sanção. O servidor não calcula multa de empresa nenhuma — ele explica o teto e o método.",
      inputSchema: sancoesInputSchema,
      outputSchema: sancoesOutputSchema,
      annotations: READ_ONLY,
    },
    (args) => sancoesEValoresHandler(args),
  );

  server.registerTool(
    "bases_legais",
    {
      title: "Bases legais",
      description:
        "As bases legais do tratamento de dados: as 10 do art. 7º (dados comuns) e as 8 hipóteses do art. 11 (dados sensíveis), cada uma com descrição, quando usar e exemplo, mais as regras de consentimento, interesse legítimo e dados de crianças. Filtros opcionais: tipo (comuns, sensiveis, todas) e base (inciso ou palavra-chave). A tool explica as bases — ela não escolhe a base de uma empresa.",
      inputSchema: basesLegaisInputSchema,
      outputSchema: basesLegaisOutputSchema,
      annotations: READ_ONLY,
    },
    (args) => basesLegaisHandler(args),
  );

  server.registerTool(
    "linha_do_tempo_lgpd",
    {
      title: "Linha do tempo da LGPD e da ANPD",
      description:
        "Linha do tempo da LGPD e da ANPD, de 2018 (sanção da lei) a 2026 (a ANPD vira agência reguladora pela Lei nº 15.352/2026): marcos, resoluções e casos, cada um com fonte. Filtros opcionais: ano, tema (lei, anpd, sancoes, incidente) e intervalo de datas.",
      inputSchema: linhaDoTempoInputSchema,
      outputSchema: linhaDoTempoOutputSchema,
      annotations: READ_ONLY,
    },
    (args) => linhaDoTempoHandler(args),
  );

  return server;
}
