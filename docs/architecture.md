# Arquitetura — lgpd-mcp

## Visão geral

Servidor MCP (Model Context Protocol) com 6 tools somente leitura sobre a LGPD. Os dados são um JSON versionado e validado; não há banco, rede externa, autenticação nem estado.

```
┌──────────────┐   stdio (JSON-RPC)    ┌─────────────────────────────────┐
│ cliente MCP  │ ───────────────────►  │  src/stdio.ts → createServer()  │
│              │                       │  (McpServer do SDK v2)          │
└──────────────┘                       └──────────────┬──────────────────┘
                                                     │
┌──────────────┐   Streamable HTTP     ┌──────────────┴──────────────────┐
│ cliente HTTP │ ───────────────────►  │  src/http-server.ts             │
│ navegador    │   /mcp · / · /api/*   │  (node:http + createMcpHandler) │
└──────────────┘                       └──────────────┬──────────────────┘
                                                     │
                              ┌──────────────────────┴──────────────────┐
                              │  src/tools/*.ts (6 handlers)            │
                              │  src/tool-handler.ts (rate limit, erro) │
                              │  src/data.ts (Zod + cache)              │
                              │  data/lgpd.json (única fonte de verdade)│
                              └─────────────────────────────────────────┘
```

## Componentes

| Arquivo | Papel |
|---|---|
| `data/lgpd.json` | Única fonte de verdade: meta, base legal, 22 artigos, 8 prazos, 9 direitos, 9 sanções + dosimetria, 18 bases legais, 13 eventos. Versionado (`meta.versao`). |
| `src/data.ts` | Esquemas Zod de todo o JSON; `loadData()` (falha rápida se inválido), `getData()` (cache em memória), `provenance()` (fonte e data para toda resposta). |
| `src/server.ts` | `createServer()`: registra as 6 tools no `McpServer` do SDK v2, com `readOnlyHint: true`. A mesma factory alimenta stdio e HTTP. |
| `src/tools/*.ts` | Um arquivo por tool: `inputSchema` (Zod), `outputSchema` (Zod), função pura de consulta (filtro sobre o JSON) e `*Handler` (via `runTool`). |
| `src/tool-handler.ts` | Wrapper comum: rate limiting (M2), log sem argumentos (A11), erro sem vazar informação (A8). `ToolError` = erro esperado com código seguro. |
| `src/results.ts` | `okResult` (texto + `structuredContent`, teto de 256 KB — M3) e `errorResult` (`{erro, detalhe}`, `isError: true`). |
| `src/rate-limit.ts` | Janela deslizante em memória: 120 chamadas/min por tool. |
| `src/stdio.ts` | Transporte stdio: valida os dados antes de aceitar a primeira chamada; logs em stderr. |
| `src/http-server.ts` | Transporte Streamable HTTP (`/mcp`) + playground (`/`, `/playground.css`, `/playground.js`) + ponte local (`/api/tools`, `/api/call`) + `/health`. CORS restrito (M5), security headers (A7), rate limiting por IP (M2), payload 1 MB e timeout 30 s (A20). |
| `src/check-data.ts` | `npm run data:check`: valida o JSON e avisa se passou da data de revisão. |
| `public/` | Playground: HTML + CSS + JS próprios, sem dependência externa. Identidade vinho/dourado/creme. O JS fala só com `/api/*` e renderiza texto por `textContent` (sem `innerHTML` com dado). |

## Decisões

- **Dados em JSON, não no código:** a lei muda; o dado muda sem tocar no código. O esquema Zod é o contrato: dado fora do esquema não sobe.
- **SDK oficial v2, sem reimplementação de protocolo:** `McpServer` + `createMcpHandler` + `serveStdio` fazem o protocolo; o projeto só registra tools e valida dados.
- **Handlers puros + `runTool`:** cada tool é uma função pura de filtro sobre o JSON. Testável sem transporte; o wrapper cuida do que é transversal (rate limit, log, erro).
- **Ponte `/api/call` só para o playground:** o caminho canônico é o protocolo MCP (`/mcp`). A ponte existe porque o navegador não fala MCP nativo — e ela chama os mesmos handlers, com a mesma validação.
- **Stateless no HTTP:** cada request cria um servidor novo (o `createMcpHandler` padrão). Sem sessão, sem estado, sem dado de usuário — nada para vazar entre chamadas.
- **Sem dependência externa em runtime:** só o SDK oficial + Zod. Menos superfície de ataque, menos coisa para auditar.
- **Sem auth na v1 (decisão registrada):** o servidor é local (`127.0.0.1`). Auth (chave de API por cliente) é evolução documentada no README; expor o HTTP sem auth é erro de operação, não de código — o README e o THREAT-MODEL avisam.

## Fluxo de uma chamada

1. O cliente chama a tool (stdio ou HTTP).
2. O SDK valida os argumentos contra o `inputSchema` (Zod) — argumento inválido é rejeitado antes do handler.
3. `runTool` checa o rate limit (120/min).
4. O handler filtra o JSON em memória e monta a resposta com `provenance()` (fonte e data).
5. `okResult` serializa (texto + `structuredContent`) com teto de 256 KB.
6. Erro esperado (`ToolError`) vira `{erro, detalhe}` com `isError: true`; erro inesperado vira `erro_interno` genérico.

## Testes

- `data.test.ts` — invariantes do JSON (contagens, incisos, fontes, provenance).
- `tools.test.ts` — cada tool: dado certo, filtro, erro estruturado.
- `protocol.test.ts` — cliente e servidor MCP reais em memória (`tools/list`, `tools/call`, `structuredContent`).
- `http.test.ts` — servidor HTTP real como processo-filho: playground, `/api/*`, `/health`, `/mcp`, CORS, 413, 429, headers.
- `adversario.test.ts` — A21 em escala de unitário: injeção, tipo errado, string gigante, traversal, XSS, rate limit, erro sem vazamento.
- `golden.test.ts` — valores jurídicos travados (15 dias, 3 dias úteis, 20 dias úteis, 5 anos, R$ 50 milhões, Vmulta, 25/02/2026).

## Evoluções documentadas

- Autenticação no HTTP (chave de API por cliente) antes de qualquer exposição.
- Mais artigos catalogados (ver Roadmap no README).
- SBOM na release (A25) e workflow do OSSF Scorecard (A18).
- Acompanhar resoluções novas da ANPD (ex.: IA Aplicada e decisões automatizadas).
