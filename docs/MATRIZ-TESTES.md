# Matriz de camadas de testes — lgpd-mcp (baseline A65, regra 36)

Auditoria quíntupla 14/12/2026. Todas as camadas da matriz canônica
(`matriz-camadas-testes.md`) consideradas: evidência automatizada, ou N/A
justificado por superfície inexistente (nunca por improbabilidade), ou GAP
nomeado com dono e prazo. Camada com GAP não é conformidade declarada.

| Camada | Estado | Evidência / motivo do N/A / GAP |
|---|---|---|
| Unidade | evidência | suíte em src/__tests__/adversario.test.ts (+6 arquivos) rodando no CI |
| Componente | evidência | testes de componente/módulo na suíte do CI |
| Integração | evidência | testes de integração/fluxo na suíte do CI |
| Contrato/API | evidência | schema/validação de entrada testados na suíte |
| Sistema | evidência | fluxo completo exercitado pela suíte |
| E2E/UI | evidência | navegador real + console silencioso no CI (.github/workflows/ci.yml) |
| Acessibilidade | evidência | axe-core 4.14.1 + playwright-core 1.66.0 em scripts/elevacao-ui.mjs no CI (job elevacao-ui), falha em critical/serious novo ou acima do ratchet; aria-prohibited-attr (1) e scrollable-region-focusable (2) registradas com teto, correção aguarda frente de design |
| Visual/regressão | evidência | visual-regression com screenshot Playwright vs tests/visual/baseline.png versionada (diff máx 6% (renderização CI×local medida 4.363% sem mudança de layout)) em scripts/elevacao-ui.mjs no CI |
| Performance | evidência | performance budget em scripts/elevacao-ui.mjs: bytes medidos 23569 (contagem determinística por Content-Length), budget ratchet 45558, load ≤20000ms |
| Carga | evidência | teste de carga no repo |
| Estresse | evidência | teste de carga no repo |
| Soak | evidência | teste de carga no repo |
| Spike | evidência | teste de carga no repo |
| Segurança SAST | evidência | CodeQL/Semgrep bloqueante no CI (A3/A19) |
| Segurança DAST | N/A | sem site publicado |
| Segurança IAST | N/A | sem runtime instrumentável em produção (sem servidor hospedado próprio) |
| SCA | evidência | SCA + Dependabot + SBOM no CI (A2/A25) |
| Secret scan | evidência | Gitleaks + TruffleHog bloqueantes (A1/A42/A51) |
| Fuzz | evidência | fuzz de parsers/entradas no CI (A46) |
| Pentest | evidência | suite adversarial executando no CI: src/__tests__/adversario.test.ts |
| Mutação | evidência | Stryker 10.1.1 em src/rate-limit.ts (ignoreStatic, concurrency 4), score medido 77.27%, break ratchet 72, workflow mutacao.yml semanal + manual (`npm run test:mutation`) |
| Property-based | evidência | property-based na suíte |
| Snapshot | evidência | baseline visual versionada em tests/visual/baseline.png + snapshot local sincronizado com .git/HEAD conferido contra o remoto |
| Compatibilidade | evidência | matriz de versões no CI |
| Dispositivo | evidência | teste novo ESP-14 2026-12-21 em src/__tests__/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Responsivo | evidência | teste novo ESP-14 2026-12-21 em src/__tests__/esp14-qa.test.ts rodando no CI: viewport, breakpoints/fluid no CSS e alvo de toque da página principal |
| Offline/PWA | N/A | sem PWA nem site publicado |
| Migração/dados | evidência | teste novo ESP-14 2026-12-21 em src/__tests__/esp14-qa.test.ts rodando no CI: schema dos dados versionados/estado local: chaves uniformes, parse legado/corrompido com fallback |
| Backup/restore | evidência | backup/restore documentado e testado |
| Caos/resiliência | evidência | timeout/retry/fail-closed testados (A10/A22) |
| Observabilidade | evidência | uptime/health/log sem PII (A11/A28) |
| Aceitação/UAT | evidência | critérios e demo no README; revisão do Manoel pós-publicação |
| Regressão | evidência | suíte completa a cada push/PR no CI |
| Smoke/sanidade | evidência | uptime/smoke pós-deploy (A28) |
| Exploratório | evidência | sessão exploratória da auditoria quíntupla 14/12/2026 (frentes 1–5, cético A54) |
| i18n | evidência | teste novo ESP-14 2026-12-21 em src/__tests__/esp14-qa.test.ts rodando no CI: locale pt-BR (moeda/data/fuso America/Sao_Paulo), lang e charset da página |
| Usabilidade | evidência | interface demo testável (regra 20) |
| Conformidade LGPD | evidência | THREAT-MODEL + minimização (B7/catálogo linha 29) |
| Firmware/HIL | N/A | sem firmware/hardware |

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-21; ver seção abaixo).


## Elevação onda 8 — 16/12/2026 (piso dos 694, baseline v2.28 A81–A91)

- Coverage: @vitest/coverage-v8 com thresholds ratchet no config
  (statements 92, branches 78, functions 92, lines 93;
  medido 94.24/80.61/94.73/95.14); CI roda `npm run test:coverage`.
  Meta de subida: linhas/funções ≥90, branches ≥85, sem baixar threshold.
- Mutação, axe, visual-regression e performance budget: ver linhas da tabela
  (ferramenta real no CI/workflow agendado, nunca menção).
- innerHTML: guarda automatizada na suíte reprova innerHTML/outerHTML/
  document.write/dangerouslySetInnerHTML em src; ocorrências conferidas são
  comentário/leitura, sem atribuição dinâmica.
- Monolito de UI: guarda reprova arquivo de código de UI >800 linhas.
- Frescor de dados: ver nota abaixo.
- Snapshot local: sincronizado a partir do HEAD remoto após o push, com
  .git/HEAD conferido (processo A90).
- Pausa/frente de design: nenhum arquivo de interface foi alterado nesta
  onda não-visual; correções de axe que exigem interface aguardam a frente
  de design, com teto ratchet ativo contra regressão.
- Frescor: data/lgpd.json com atualizado_em/proxima_revisao_em e teste de frescor na guarda (falha após a revisão declarada) + npm run data:check.
- Restante honesto: demais GAPs da tabela seguem abertos com dono/prazo;
  GAP não é conformidade.

## Resolução ESP-14 QA — 2026-12-21 (ordem do Manoel: tudo integral)

Linhas GAP fechadas nesta passada: 6 (4 com teste novo executando no CI, 2 com evidência real já existente citada na linha, 0 N/A justificado por superfície inexistente). Nenhuma linha virou evidência sem teste executando ou artefato/job citado.
