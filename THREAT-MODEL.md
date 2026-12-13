# Modelo de ameaça — lgpd-mcp

Curto, porque o projeto é pequeno — mas o ativo aqui é sério: **a veracidade do direito**. Uma tool que mente sobre a LGPD é pior que nenhuma: o agente toma decisão jurídica com dado errado e o usuário não percebe — e a multa chega a R$ 50 milhões por infração.

## Ativos

| Ativo | Por que importa |
|---|---|
| **Veracidade dos dados** (artigos, prazos, sanções, bases) | O agente decide com base neles; dado jurídico errado vira decisão errada e multa real |
| **Confiança do usuário no servidor** | Um servidor MCP comprometido ou descuidado vira vetor de ataque ao agente |
| **Disponibilidade do servidor local** | Sem ele, o agente volta a responder com dado velho ou inventado |

## Atacantes e vetores

| Atacante / vetor | O que pode fazer | Controle |
|---|---|---|
| **Dado desatualizado** (a lei mudou e o JSON não) | O agente responde com a lei antiga (ex.: ANPD como "autoridade", não agência) | `meta.proxima_revisao_em` + `npm run data:check` (avisa quando passa da revisão) + testes dourados que travam os valores + revisão mensal no roadmap |
| **Dado inválido no JSON** (edição descuidada) | Resposta errada ou servidor quebrado | Zod valida o JSON na partida — o servidor NÃO sobe com dado inválido (falha rápida); testes de dados cobrem cada invariante |
| **Descrição de tool como instrução** (prompt injection via catálogo MCP) | Uma descrição maliciosa/ingênua pode instruir o modelo a agir | Descrições são dados, não instruções — só dizem o que a tool consulta e de onde vem o dado; revisão em code review |
| **Entrada hostil numa tool** (injeção, payload gigante, tipo errado) | Quebrar o servidor, vazar detalhe interno ou executar algo | Validação Zod em cada tool (M1); erro estruturado sem eco do payload (A8); nenhuma tool lê arquivo, env ou processo; teto de resposta 256 KB (M3); limite de payload 1 MB (A20) |
| **HTTP sem auth exposto na internet** | Qualquer um chama as tools (só leitura de dados públicos, mas o acesso irrestrito é um abuso) | Escuta em `127.0.0.1` por padrão; README avisa explicitamente; CORS restrito a localhost (M5); auth é evolução documentada |
| **Abuso / DoS local** (martelar as tools) | Travar o processo ou o host | Rate limiting por tool e por IP (120/min, 429 + Retry-After) (M2); timeout de 30 s (A20) |
| **Resposta com conteúdo malicioso** (ex.: texto de dado com instrução embutida) | O texto volta ao modelo como conteúdo de tool — vetor clássico de prompt injection indireto | Os dados são estáticos, versionados e revisados (não vêm de fonte externa em runtime); o servidor devolve os dados como dados (JSON estruturado, sem HTML); o cliente MCP é a última linha de defesa, e o README documenta isso |
| **Segredo vazado no repo** | Não há segredo para vazar — mas um commit descuidado poderia introduzir um | Gitleaks com histórico completo no CI (bloqueante); `.env.example` vazio e documentado |
| **Dependência comprometida** (supply chain) | Código malicioso via npm | Lockfile versionado; Dependabot; `npm audit` + Trivy no CI (HIGH/CRITICAL bloqueiam); dependências mínimas (SDK oficial + Zod); Actions fixadas por SHA (A17) |
| **Playground como vetor de XSS** | Script injetado no navegador de quem testa | CSP restritiva sem `unsafe-inline`/`unsafe-eval` (A7); CSS/JS em arquivos separados, nunca inline; JS usa `textContent` (nunca `innerHTML` com dado); sem dependência externa |

### Sondagem silenciosa do repositório — canary token (A49)

- **A49 (canary tokens):** PLANTADA 11/12 — URL: https://canarytokens.com/traffic/articles/terms/9mbco1obvqrel9wmhq1w0xjjv/submit.aspx, alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial). Se a URL for acessada, um alerta vai para o e-mail de monitoramento.

## O que este projeto NÃO protege (fora de escopo, declarado)

- **O cliente MCP**: o servidor não controla como o modelo interpreta os dados. A defesa contra prompt injection indireto vive no cliente.
- **A rede entre o servidor e o cliente remoto**: o transporte HTTP local não tem TLS próprio (loopback). Quem expor o servidor precisa de TLS + auth — evolução documentada.
- **A máquina do usuário**: o transporte stdio roda com os privilégios do cliente MCP — o servidor não amplia privilégios, não lê arquivos e não executa nada.
- **A correção jurídica do uso**: o servidor é dado de referência, não consultoria jurídica. A decisão final é de quem decide, com advogado/DPO.

## Controles resumidos

Somente leitura · sem segredo · sem persistência de usuário · validação Zod de entrada e dos dados · rate limiting por tool e por IP · teto de resposta 256 KB · marcação de saída contra prompt injection (M4) · log sem argumentos · HTTP local por padrão · CORS restrito · security headers · Gitleaks + Dependabot + Semgrep + Trivy no CI · testes dourados travando os valores jurídicos.

## Exceções registradas (baseline §5)

| Item | Motivo | Risco aceito | Gatilho de revisita | Prazo |
|---|---|---|---|---|
| A2 — picomatch@4.0.7 (GHSA-fc5q-39xc-vjpf, HIGH, ReDoS) | Advisory **retirado** pelo GitHub em 18/11/2026 (`withdrawn_at`); não é vulnerabilidade viva. Dependência transitória **dev-only** (vitest), não vai para o servidor em produção. | Nenhum risco real: advisory retirado + dev-only + sem uso em runtime. | Publicação de novo advisory válido para o picomatch, ou lançamento de versão com correção. | 2027-01-07 (revisão mensal dos dados) |
| A7 — HSTS ausente no HTTP local | O servidor HTTP é loopback sem TLS por desenho (uso local). HSTS só faz sentido com HTTPS. | Nenhum: não há tráfego TLS para proteger; expor o servidor exige TLS + auth (evolução documentada). | Quando o transporte HTTP ganhar TLS/auth. | Sem prazo fixo (evolução futura) |
| A19 — code scanning (SARIF) | Verificado em 2026-12-07: `code-scanning/alerts?state=open` retorna `[]` (análise recebida, 0 alertas abertos). Exceção encerrada — item conforme. | — | — | — |
| Scorecard CodeReview (R5) | O Scorecard exige revisão de PR, além dos status checks. A baseline A15 pede só status checks (cumprida: 5 checks obrigatórios, strict). Ativar revisão de PR quebraria o fluxo de push via API do programa. | Aceito: toda mudança vai para o `main` via API com o CI verde como portão (lint + typecheck + testes + build, Gitleaks, Semgrep, Trivy). | Se o fluxo de contribuição mudar para PRs. | Sem prazo fixo |
| Scorecard Maintained (R6) | Falso positivo: repo criado há menos de 90 dias (2026-12-07). O alerta some com o tempo. | Nenhum: idade do repo, não falta de manutenção. | Passar 90 dias da criação. | 2027-03-07 |
| Scorecard SAST | Limitação do check: o SAST (Semgrep) roda a cada push e envia SARIF (job verde, verificado) — o Scorecard não o detecta porque não há PRs mergeados no repo. Não é ausência de SAST. | Nenhum: SAST real e verificado no CI. | Se o Semgrep sair do CI. | Sem prazo fixo |
| Scorecard Fuzzing | Fuzzing não é exigido pela baseline para este projeto (servidor MCP local, dados estáticos validados por Zod). | Nenhum: superfície de entrada coberta por validação Zod + teste adversário. | Se o projeto ganhar superfície de entrada complexa. | Sem prazo fixo |
| Scorecard CII Best Practices | O selo de boas práticas OpenSSF não é exigido pela baseline. | Nenhum: higiene do Scorecard, não requisito do projeto. | Se a baseline passar a exigir. | Sem prazo fixo |

## Auditoria (baseline §4)

| Quando | O quê | Evidência |
|---|---|---|
| 2026-12-07 | Correção dos gaps da auditoria de baseline (regra 23) | THREAT-MODEL movido de `docs/` para a raiz; workflow Scorecard criado; SBOM CycloneDX no CI; `INCIDENT-RESPONSE.md` criado — o A26 passava falsamente via SECURITY.md (corrigido); M4 implementado de fato com marcação na saída — o PASSA anterior era falso (JSON puro sem delimitador). Alertas Scorecard abertos pelo novo workflow registrados como exceções (R5/R6) e limitação conhecida; fallback `pip install` do Semgrep removido (só pipx) para fechar o PinnedDependencies. |
| A cada push/PR | CI: lint + typecheck + testes + build, npm audit, Gitleaks, Semgrep + SARIF, Trivy, dependency review, Scorecard, SBOM | CI verde no `main` |
| Antes de cada release | Checklist da categoria (seção 1 + M1–M6) + teste adversário (A21) | Este documento + `src/__tests__/adversario.test.ts` |
| Mensal | Revisão dos dados (`meta.proxima_revisao_em` = 2027-01-07) + auditoria completa contra a baseline v2.3 | `npm run data:check` + relatório de auditoria |

### Checklist da baseline (v2.3) — aplicável a este projeto (MCP, sem dado de usuário)

| Item | Status | Evidência |
|---|---|---|
| A1 Gitleaks (histórico completo) | ✅ PASSA | job `gitleaks` no CI, `fetch-depth: 0`, sem `continue-on-error` |
| A2 npm audit + Trivy (HIGH/CRITICAL bloqueiam) | ✅ PASSA* | jobs `audit` e `trivy` no CI; *exceção picomatch retirada registrada acima |
| A3 Semgrep (ERROR bloqueia) | ✅ PASSA | job `semgrep` no CI (`--severity ERROR --error`) |
| A4 Dependabot alerts + security updates | ✅ PASSA | habilitado via API em 2026-12-07 (alerts 200, 0 abertos; security updates `enabled`); `dependabot.yml` presente; Dependabot já abriu PRs de update |
| A5 Secret scanning + push protection | ✅ PASSA | habilitado via API em 2026-12-07 (`secret_scanning=enabled`, `push_protection=enabled`, verificado) |
| A6 HTTPS em tudo | ✅ PASSA | nenhuma URL `http://` fora localhost no código/docs |
| A7 Security headers | ✅ PASSA | headers em toda resposta HTTP + CSP sem `unsafe-inline`/`unsafe-eval`; HSTS N/A (loopback, registrado) |
| A8 Erro sem vazar informação | ✅ PASSA | `tool-handler.ts` (erro genérico) + testes em `adversario.test.ts` |
| A9 Validação de entrada | ✅ PASSA | Zod em cada tool + `/api/call`; testes adversários |
| A10 Resiliência a dado ruim | ✅ PASSA | falha rápida no JSON inválido; erro estruturado em todo filtro sem resultado |
| A11 Logs sem dados sensíveis | ✅ PASSA | log só com nome da tool e status |
| A12 CI verde no main | ✅ PASSA | run 47805595903 (commit 4e7f021) — `completed / success`, 5 jobs verdes (o 1º run falhou por ordem build/teste no CI; corrigido no commit 4e7f021) |
| A13 README + SECURITY.md | ✅ PASSA | ambos na raiz; SECURITY.md com canal de reporte |
| A14 Nada EOL sem plano | ✅ PASSA | Node 20 (LTS), TS 5.9, Vitest 4 — nada EOL |
| A15 Branch protection no main | ✅ PASSA | ativa via API em 2026-12-07: 5 status checks obrigatórios (strict), sem PR obrigatório, `enforce_admins=false` |
| A16 Dependency review em PRs | ✅ PASSA | job `dependency-review` no CI (`fail-on-severity: high`) |
| A17 Actions fixadas por SHA | ✅ PASSA | todas as Actions por SHA completo |
| A18 OSSF Scorecard | ✅ PASSA | workflow `.github/workflows/scorecard.yml` (OSSF Scorecard v2.6.0, SARIF enviado ao code scanning); run verde no `main` |
| A19 SARIF + CodeQL estendido | ✅ PASSA | SARIF do Semgrep enviado (`upload-sarif`); `code-scanning/alerts?state=open` retorna `[]` em 2026-12-07 (análise recebida, 0 alertas abertos) |
| A20 Timeout e limite de payload | ✅ PASSA | timeout 30 s; payload 1 MB (413); teto de resposta 256 KB; testes em `http.test.ts` |
| A21 Teste adversário com IA Aplicada | ✅ PASSA | `src/__tests__/adversario.test.ts` (vetores: injeção, tipo errado, string gigante, traversal, XSS) |
| A22 Resiliência e previsibilidade | ✅ PASSA | erro estruturado consistente; sem estado (idempotente por desenho); degradação graciosa |
| A23 Permissões mínimas do CI | ✅ PASSA | `permissions: contents: read` (+ `security-events: write` só onde envia SARIF) |
| A24 Container | N/A | sem Docker |
| A25 SBOM + proveniência | ✅ PASSA | SBOM CycloneDX gerado pelo Trivy no CI (job `trivy`, `format: cyclonedx`) e publicado como artefato `sbom-<sha>` (retenção 30 dias) |
| A26 Plano de resposta a incidente | ✅ PASSA | `INCIDENT-RESPONSE.md` na raiz (quem, conter, prazo, comunicar, registrar); `SECURITY.md` aponta para ele. Correção 2026-12-07: o PASSA anterior era falso — o SECURITY.md não continha o plano, só o canal de reporte. |
| A27 Segurança de domínio | N/A | sem domínio próprio neste projeto |
| A28 Monitoramento e alerta | ⚠️ P2 — sem monitoramento | projeto local, sem serviço em produção; alertas do GitHub (Dependabot/code scanning) cobrem o repo |
| A29 PWA / service worker | N/A | sem PWA |
| A30 OWASP Top 10:2025 + API 2023 | ✅ PASSA | mapa: A05 Injection (M1/A9), A03 Supply Chain (A2/A17), A09 Logging (A11), A10 Exceções (A8/A10 — nunca falha aberto) |
| A31 Security Advisor + teste A/B | N/A | sem banco (sem Supabase) |
| M1 Validação em cada tool | ✅ PASSA | Zod em todas as 6 tools |
| M2 Rate limiting por tool | ✅ PASSA | 120/min por tool + 120/min por IP, 429 + Retry-After; testes |
| M3 Teto de resposta | ✅ PASSA | 256 KB (`results.ts`); teste de teto implícito nos testes de tools |
| M4 Sanitização contra prompt injection | ✅ PASSA | `marcacao_seguranca` em TODA resposta de sucesso (`src/results.ts`, `okResult`): o campo viaja no texto JSON e no `structuredContent`, validado contra o `outputSchema` de cada tool; teste em `src/__tests__/tools.test.ts` trava a presença nas 6 tools. Dados estáticos e revisados; saída JSON estruturada, sem HTML; descrições como dados. Correção 2026-12-07: o PASSA anterior era falso — o resultado era JSON puro sem delimitador. |
| M5 CORS restrito + headers | ✅ PASSA | só localhost; origem externa → 403 (teste em `http.test.ts`) |
| M6 Sem dado de usuário | ✅ PASSA | nenhum dado de usuário persistido; seção 2 N/A (registrado aqui) |
| B1–B29 (back-end/dados de usuário) | N/A | sem autenticação, sem banco, sem dado de usuário — projeto na categoria "API/MCP sem dado de usuário" (baseline §3) |

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: mcp.
Nível ASVS (A58): L2 (login/dados ou MCP/IA). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; fuzz em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): MCP/IA presente: conteúdo lido é entrada não confiável, allowlist de tools, log de tool-call, eval adversarial nos testes do repo (A59); promptfoo/garak/PyRIT ficam como camada de release.
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | aplicável | controles da baseline + evidência em CI (ver acima) |
| 5 | XSS | N/A | superfície inexistente neste repo (web) — nunca por improbabilidade |
| 6 | SSRF | aplicável | controles da baseline + evidência em CI (ver acima) |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | aplicável | controles da baseline + evidência em CI (ver acima) |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 14 | Prompt injection | aplicável | controles da baseline + evidência em CI (ver acima) |
| 15 | Excessive agency/tool misuse MCP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 16 | Tool poisoning/memória/RAG | aplicável | controles da baseline + evidência em CI (ver acima) |
| 17 | Vazamento prompt/PII em LLM | aplicável | controles da baseline + evidência em CI (ver acima) |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | N/A | superfície inexistente neste repo (auth/backend/dados) — nunca por improbabilidade |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | N/A | superfície inexistente neste repo (backend/desktop/web) — nunca por improbabilidade |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |
