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
| AUD-09 | NÃO PASSA — aguardando cético independente | segunda verificação por agente diferente do construtor ainda não executada nesta passada; quem corrigiu não se autoaprova |
