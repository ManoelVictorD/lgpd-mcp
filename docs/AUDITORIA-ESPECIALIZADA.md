# Auditoria especializada — lgpd-mcp

Data: 2026-12-17 (passada das 05:30 -03) · HEAD auditado: `e308c9734783470b4de0ef6e2059567f1166ab63`
Método: screenshots desktop/tablet/mobile capturados e olhados com rubrica,
axe WCAG 2A/AA injetado no navegador, sonda de rede/console/semântica,
assinatura de layout comparada (auditores.py) e suíte do repositório rodada
antes e depois das correções. Defeito encontrado foi corrigido na mesma
passada, com regressão nomeada pelo erro real e re-verificação.

Arquétipo: selo jurídico editorial — selo circular LGPD 13.709/2018, serifada, vinho/papel, linha do tempo da lei. Vizinho mais próximo na assinatura: fila-tarefas
(semelhança 0,111; limiar de reprovação 0,80).

## Defeitos encontrados e corrigidos nesta passada

- axe serious `aria-prohibited-attr` no trilho da linha do tempo e `scrollable-region-focusable` nos `<pre>` — corrigido (role=group + tabindex=0) e re-medido 0 violações.

## Vereditos

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 | PASSA | assinatura de layout comparada com vizinhos do lote e acervo (auditores.py): semelhança máxima 0,111 — longe da família MCP gêmea; arquétipo selo jurídico editorial — folha de contato olhada |
| AUD-02 | PASSA | screenshots desktop/tablet/mobile olhados com rubrica: zero sobreposição/corte, overflowX=0, aviso de dados de referência no topo, estado sem servidor explicado |
| AUD-03 | PASSA | percurso exercido: âncoras para testador/linha do tempo, chamar tool pelo playground (erro orientado sem servidor), foco visível e regiões roláveis focáveis |
| AUD-04 | PASSA | axe WCAG 2A/AA: 0 violações (24 passes) após correção; contraste AA; budget medido: 29.178 bytes no playground |
| AUD-05 | PASSA | console: erro só de /api/tools no serve estático (rota existe no http-server e é testada); innerHTML: guarda anti-innerHTML na suíte (elevacao-guard) |
| AUD-06 | PASSA | suíte rodada: 81/81 testes (dados validados com Zod, protocolo MCP, transporte HTTP real, adversário); fonte e data em cada resposta |
| AUD-07 | PASSA | ponta a ponta playground→/api/call→tool coberto no teste de transporte HTTP com servidor real; fluxo de erro (payload, rate limit, CORS) testado |
| AUD-08 | PASSA | referências aplicadas: Lei nº 13.709/2018 e resoluções ANPD como fonte primária versionada (data/lgpd.json), SDK oficial MCP, padrão fonte+data por resposta |
| AUD-09 | PASSA | cético independente tentou refutar cada PASSA AUD-01..08 com captura, axe, grep e suíte próprios — detalhe na seção AUD-09 abaixo |

## AUD-09 — cético independente (segunda verificação)

Independência: quem assina esta seção não construiu, não auditou (AUD-01..08) nem corrigiu este repositório nesta passada. Método: tarball do HEAD remoto baixado para diretório próprio, fonte viva conferida ANTES de ler os vereditos — captura própria desktop/tablet/mobile com console/overflow e screenshots olhados, axe próprio, grep de innerHTML e suíte rodada — e só depois confronto com cada veredito AUD-01..08. Folhas de contato desktop+mobile da passada olhadas pelo cético procurando gêmeo/arquétipo repetido não apontado: nenhum gêmeo entre os 7 nem contra o restante da folha.

Tentativas de refutação:
- AUD-01 selo jurídico editorial creme/vinho × família MCP da folha (reforma-mcp verde, mcp-guard roxo): arquétipos distintos, sem gêmeo.
- AUD-02 captura própria 3 viewports: overflowX=0, zero sobreposição/corte; sublinhado de 'IA Aplicada' quebra em duas linhas no mobile sem cortar texto — cosmético, não defeito de layout. KPIs em '—' com aviso 'não foi possível carregar os dados do servidor local' — estado de erro explicado.
- AUD-05 console: 404 só de /api/tools no serve estático; rota existe no http-server e é testada. innerHTML: grep próprio, nenhum.
- AUD-04 axe próprio: 0 critical/serious; só region (moderate, best-practice).
- AUD-06/07 suíte: `npm test` em clone limpo sem build falha (http.test sobe dist/http-server.js) — pré-requisito documentado no README (build antes do test) e no CI (build → test:coverage); após `npm run build`, 81/81 verdes, bate com o declarado. Não prospera como defeito.
- Frescor do README: contagem declarada 70 testes contra 81 reais — defasada.

Refutações que prosperaram (corrigidas na mesma passada pelo cético):
- Frescor (melhoria): README declarava 70 testes; suíte real tem 81.
- Correção: README: 70 → 81 testes (2 ocorrências), conferido contra a suíte rodada pelo cético.

AUD-09 lgpd-mcp: PASSA — nenhum PASSA AUD-01..08 refutado; refutação de frescor corrigida e re-verificada nesta passada.

## Onda G4 2026-12-19 — classes novas (gh-workflows-ativos)

- Causa/correcao: workflow CI estava disabled_manually e foi reativado via API (PUT actions/workflows/<id>/enable) antes deste push; preventivo race de caminho em scripts/format-check.mjs, scripts/lint-real.mjs: Dirent (withFileTypes), symlink nao seguido, leitura por fd com fstatSync/O_NOFOLLOW, mesmo comportamento e saida (format ok: 60 arquivos; lint ok: 8 arquivos).
- Verificacao: diff conferido arquivo a arquivo, scripts alterados executados localmente quando aplicavel e CI no HEAD deste commit acompanhado ate concluir; alertas CodeQL nao-Scorecard abertos conferidos apos o run.
- AUD-01..09: PASSA na ultima ocorrencia registrada (auditoria de 2026-12-19), sem regressao introduzida por esta correcao.
