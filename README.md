# lgpd-mcp — LGPD para agentes de IA Aplicada, com fonte e data

> **Dados de referência, não consultoria jurídica.** Confirme com um advogado ou com o encarregado de dados (DPO) antes de qualquer decisão.

O agente de IA Aplicada responde sobre a LGPD com dado velho ou inventado — a lei mudou em 2026 (a ANPD virou agência reguladora pela Lei nº 15.352/2026) e o agente não sabe. Uma resposta errada sobre LGPD vira decisão errada — e multa de até **R$ 50 milhões por infração** (art. 52, II).

O **lgpd-mcp** é um servidor MCP (Model Context Protocol) que dá ao agente a LGPD com **fonte e data em cada resposta**: artigos, prazos, os 9 direitos do titular, sanções e valores, bases legais e a linha do tempo da lei e da ANPD. Os dados vivem em JSON versionado (`data/lgpd.json`), validados com Zod na partida do servidor.

Complementa o [brasil-mcp](https://github.com/ManoelVictorD/brasil-mcp) (dados públicos brasileiros) e o [reforma-mcp](https://github.com/ManoelVictorD/reforma-mcp) (reforma tributária) — não compete com eles.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## As 6 tools

| Tool | O que devolve |
|---|---|
| `consulta_artigo` | Artigo da LGPD por número (`7`, `18`, `52`, `55-A`) ou por tema (`direitos`, `sancoes`, `anpd`, `2026`…). Sem filtro, o catálogo completo (22 artigos). |
| `consulta_prazos` | Prazos: resposta ao titular (**15 dias**, art. 19, II), comunicação de incidente à ANPD e ao titular (**3 dias úteis**, Res. CD/ANPD nº 15/2024), complementação (20 dias úteis), registro de incidente (5 anos) e os demais. |
| `direitos_do_titular` | Os **9 direitos do art. 18**, explicados, com como exercer cada um. Filtro por inciso (I–IX) ou palavra-chave (`portabilidade`, `acesso`). |
| `sancoes_e_valores` | As **9 sanções do art. 52**, o teto da multa (**2% do faturamento, R$ 50 milhões por infração**) e a dosimetria da Res. CD/ANPD nº 4/2023, com um caso recente (TikTok, R$ 153,7 mi, ago/2026). |
| `bases_legais` | As **10 bases do art. 7º** (dados comuns) e as **8 hipóteses do art. 11** (dados sensíveis), com quando usar e exemplo de cada uma, mais as regras de consentimento e interesse legítimo. |
| `linha_do_tempo_lgpd` | A linha do tempo da LGPD e da ANPD, de 2018 (sanção da lei) a 2026 (a ANPD vira agência reguladora). Filtros por ano, tema e intervalo de datas. |

Toda resposta carrega `fonte`, `dados_versao`, `atualizado_em`, `proxima_revisao_em` e o `aviso` de não-consultoria jurídica. Artigo fora do catálogo, prazo desconhecido ou filtro sem resultado devolve erro estruturado (`{erro, detalhe}`) — nunca dado inventado.

## O que mudou em 2026 (por que este servidor existe)

- **25/02/2026 — Lei nº 15.352/2026:** a Autoridade Nacional de Proteção de Dados vira **Agência Nacional de Proteção de Dados (ANPD)**, autarquia de natureza especial nos termos da Lei das Agências Reguladoras, com autonomia funcional, técnica, decisória, administrativa e financeira. Cria a carreira de Regulação e Fiscalização de Proteção de Dados.
- **17/03/2026 — Lei nº 15.211/2025 em vigor:** o Estatuto Digital da Criança e do Adolescente entra em vigor; a ANPD ganha novas atribuições.
- **Jun/2026:** a ANPD tinha **19 processos sancionadores abertos**, com a fiscalização de IA Aplicada como eixo prioritário do Mapa 2026–2027.
- **Ago/2026:** multa de **R$ 153,7 milhões** à controladora do TikTok por cinco violações — o teto de R$ 50 milhões opera **por infração**, não por processo.

Um agente treinado com dados de 2025 não sabe nada disso. Este servidor é a fonte que falta.

## Como funciona

```
┌────────────────┐     stdio / HTTP      ┌──────────────────────┐
│  cliente MCP   │ ◄──────────────────► │  lgpd-mcp            │
│  (Claude,      │   JSON-RPC / MCP      │  6 tools, só leitura │
│   Cursor,      │                       │  dados em JSON       │
│   Codex…)      │                       │  versionado + Zod    │
└────────────────┘                       └──────────────────────┘
```

- **Somente leitura:** nenhuma tool escreve, deleta, executa ou guarda nada. Não há banco, não há segredo, não há rede (os dados são locais).
- **Dados versionados:** `data/lgpd.json` é a única fonte de verdade. O servidor valida o JSON com Zod na partida e **não sobe** se ele estiver inválido.
- **Transportes:** `stdio` (padrão, local) e `HTTP streamable` (`/mcp`), com playground em `/`.
- **Segurança:** validação de entrada em cada tool (Zod), rate limiting por tool (120/min) e por IP, teto de resposta (256 KB), marcação de saída contra prompt injection, erro sem vazar informação, CORS restrito a localhost, security headers em toda resposta HTTP. Ver [`THREAT-MODEL.md`](THREAT-MODEL.md) e [`SECURITY.md`](SECURITY.md).

## Como rodar

```bash
npm ci
npm run build
npm run data:check   # valida data/lgpd.json e mostra versão e revisão
npm test             # 81 testes
```

### stdio (local — o modo padrão)

```bash
npm start
```

### HTTP + playground

```bash
npm run start:http
# MCP em http://127.0.0.1:3000/mcp
# playground em http://127.0.0.1:3000/
```

O **playground** é a interface para testar as 6 tools sem cliente MCP: escolha a tool, preencha os argumentos e veja a resposta com fonte e data destacadas — além da linha do tempo interativa e do painel das 9 sanções. Ele fala com a ponte local `/api/call`, que chama os mesmos handlers das tools MCP.

> O servidor HTTP escuta em `127.0.0.1` por padrão. **Não exponha na internet sem autenticação** — a v1 não tem auth (evolução documentada em [`docs/architecture.md`](docs/architecture.md)).

## Configuração nos principais clientes MCP

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "lgpd-mcp": {
      "command": "node",
      "args": ["/caminho/absoluto/para/lgpd-mcp/dist/stdio.js"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add lgpd-mcp -- node /caminho/absoluto/para/lgpd-mcp/dist/stdio.js
```

### Cursor (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "lgpd-mcp": {
      "command": "node",
      "args": ["/caminho/absoluto/para/lgpd-mcp/dist/stdio.js"]
    }
  }
}
```

### VS Code (`settings.json`)

```json
{
  "mcp": {
    "servers": {
      "lgpd-mcp": {
        "command": "node",
        "args": ["/caminho/absoluto/para/lgpd-mcp/dist/stdio.js"]
      }
    }
  }
}
```

### ChatGPT (Developer Mode)

No modo desenvolvedor, conecte o servidor via HTTP streamable em `http://127.0.0.1:3000/mcp` (rode `npm run start:http` antes).

Exemplos prontos em [`examples/`](examples/).

## Exemplos de perguntas que o agente passa a responder certo

- "Qual é o prazo para responder um pedido de acesso do titular?" → **15 dias** (art. 19, II).
- "Quanto tempo tenho para comunicar um vazamento à ANPD?" → **3 dias úteis** (Res. CD/ANPD nº 15/2024); 6 dias úteis para agente de pequeno porte.
- "Qual é o valor máximo da multa da LGPD?" → **2% do faturamento, teto de R$ 50 milhões por infração** — e o teto é por infração (TikTok: R$ 153,7 mi por 5 violações, ago/2026).
- "Quais são os direitos do titular?" → os 9 do art. 18, com como exercer cada um.
- "Posso tratar dado de saúde com consentimento?" → só nas hipóteses do art. 11 — consentimento específico e destacado é uma delas.
- "O que mudou na ANPD em 2026?" → virou agência reguladora (Lei nº 15.352/2026).

## Como atualizar os dados

A lei muda; os dados acompanham. O procedimento é sempre o mesmo:

1. Edite `data/lgpd.json` (nunca o código): acrescente ou corrija o item, com a fonte.
2. Suba `meta.versao` (semântica: `1.0.0` → `1.1.0` para dado novo, `1.0.1` para correção).
3. Ajuste `meta.atualizado_em` (data de hoje) e `meta.proxima_revisao_em`.
4. Rode `npm run data:check` e `npm test` — os testes dourados travam os valores que não podem mudar sem revisão.
5. Atualize o README se o escopo mudar.

Fontes canônicas para atualizar: Planalto (texto da Lei nº 13.709/2018 e da Lei nº 15.352/2026), Diário Oficial da União (resoluções CD/ANPD) e o site da ANPD (gov.br/anpd).

## Stack

- **Node 20+** + **TypeScript** (strict) — ESM puro.
- **SDK oficial MCP** — `@modelcontextprotocol/sdk` v2 (`@modelcontextprotocol/server` + `@modelcontextprotocol/node`), o mesmo do arsenal (`modelcontextprotocol/typescript-sdk`).
- **Zod 4** — validação de entrada (cada tool) e dos dados (`data/lgpd.json`).
- **Vitest 4** — 81 testes (dados, tools, protocolo MCP em memória, HTTP real, adversário, dourados).
- **ESLint 9** (typescript-eslint, strict type-checked) + **GitHub Actions** (lint + typecheck + testes + build, Gitleaks, auditoria de dependências, Semgrep + SARIF, Trivy, dependency review; Actions fixadas por SHA).

## Segurança

Ver [`SECURITY.md`](SECURITY.md) (como reportar vulnerabilidade) e [`THREAT-MODEL.md`](THREAT-MODEL.md) (modelo de ameaça, controles e exceções registradas).

Resumo: somente leitura; nenhum segredo no código (Gitleaks com histórico completo no CI); dependências auditadas (npm audit + Trivy, HIGH/CRITICAL bloqueiam); SAST (Semgrep, ERROR bloqueia, SARIF no code scanning); Dependabot alerts + security updates; secret scanning + push protection; branch protection no `main`.

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/traffic/articles/terms/9mbco1obvqrel9wmhq1w0xjjv/submit.aspx — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Roadmap

- [ ] Mais artigos catalogados (arts. 8º, 10, 15, 17, 21, 22, 26, 28, 31, 32, 40, 44, 45, 47, 49, 51, 54, 55-B a 55-L).
- [ ] Resolução CD/ANPD de 2026 sobre IA Aplicada e decisões automatizadas, quando publicada.
- [ ] Autenticação no transporte HTTP (chave de API por cliente).
- [ ] Modo `streamable` com sessões (o handler atual é stateless).
- [ ] Tradução do README (EN).

## Licença

MIT — ver [LICENSE](LICENSE).




Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm start
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
