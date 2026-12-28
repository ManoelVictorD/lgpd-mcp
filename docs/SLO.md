# SLO e recuperação — lgpd-mcp — LGPD para agentes de IA Aplicada, com fonte e data

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Encerramento gracioso, registro de 2026-12-28, ESP-10

No transporte HTTP, SIGTERM e SIGINT param de aceitar conexão nova, fecham as conexões ociosas na hora, deixam a consulta em andamento terminar e encerram o processo com código zero. Se alguma conexão travar, o prazo de 10 segundos fecha tudo à força e o processo sai com código um, para o orquestrador enxergar a falha.

Números próprios: teto de corpo de 1 MB, timeout de servidor de 30 segundos e limite de 120 chamadas por minuto, então a drenagem de 10 segundos cobre a consulta jurídica mais lenta sem segurar a troca de versão. Gatilho de revisão: se o transporte HTTP ganhar sessão com estado, a drenagem passa a avisar as sessões antes de fechar.
