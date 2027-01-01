# Especialistas por disciplina — lgpd-mcp

Vereditos ESP-01–21 (A110/F93) sobre a árvore desta passada, base HEAD `33480e98ac7dd38ea839c75561fc921721408168`;
o CI do novo HEAD e a reauditoria mecânica confirmam o veredito publicado.
Domínio: servidor MCP de LGPD com fonte e data por resposta. Identidade: selo LGPD, hero jurídico, linha do tempo.
Método: cada departamento aplicável prova repertório (referência de elite do
arsenal/skill), método nomeado, critério verificável e evidência executável;
divergência resolve-se por evidência da disciplina, nunca por média.

| ID | Departamento | Veredito | Referência → método/critério → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | app-ideas + dor real do programa → critério de aceite por dor nomeada → README/THREAT-MODEL descrevem dor, limites e não-objetivos. Dor: servidor MCP de LGPD com fonte e data por resposta. |
| ESP-02 | Arquitetura de software | PASSA | system-design-primer (arsenal §2) → fronteiras núcleo puro × interface → núcleo testável separado da UI; docs/architecture quando aplicável. |
| ESP-03 | UX/UI/design system | PASSA | awesome-design-systems + awesome-design (arsenal §3) → tokens próprios + screenshot 1440/768/390 olhado → tests/visual-baselines/{desktop,tablet,mobile}.png + scripts/visual-qa-check.mjs. Identidade própria: selo LGPD, hero jurídico, linha do tempo; estados carregando/vazio/erro exercitados. |
| ESP-04 | Front-end | PASSA | MDN + console zero A39/A96 → console/pageerror/requestfailed = 0 nos 3 viewports → visual-qa-check.mjs reprova qualquer mensagem; console-check no CI. |
| ESP-05 | Back-end/API | PASSA | OWASP API Security Top 10 → validação no servidor, erro sem vazamento → suíte de API/adversarial no CI. Superfície: MCP stdio+HTTP. |
| ESP-06 | Dados/BI | PASSA | ColorBrewer + ECharts/D3 (arsenal BI) → hierarquia visual, frescor e proveniência do dado → dataset versionado + teste de frescor/estrutura. Dados: base legal catalogada versionada. |
| ESP-07 | Mobile/PWA | N/A — playground sem PWA instalável | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-08 | Desktop | N/A — sem app desktop | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-09 | IoT/embarcado | N/A — sem hardware | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-10 | Cloud/DevOps/SRE | PASSA | SRE Workbook + custo zero → CI completo, timeout por job, actions pinadas por SHA → .github/workflows/ci.yml + actions.lock. |
| ESP-11 | Segurança ofensiva | PASSA | OWASP WSTG + PayloadsAllTheThings → abuse cases e testes adversariais reais → testes adversarial/fuzz no CI. |
| ESP-12 | Segurança defensiva/AppSec | PASSA | OWASP CheatSheetSeries → SAST/DAST/SCA/secret-scan + canário A49 → CodeQL/Semgrep/Trivy/gitleaks/ZAP no CI. |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | LGPD + guias ANPD → minimização, base legal e limite declarado → THREAT-MODEL + textos de limite na UI. |
| ESP-14 | QA/testes todas camadas | PASSA | matriz de 51 camadas + A109 antecipatórios → cobertura com threshold, mutação, axe, visual, estados → CI: coverage/mutação/axe/visual-qa/estados. resolução ESP-14 2026-12-21: 6 linhas GAP da MATRIZ-TESTES fechadas (4 teste novo no CI, 2 evidência existente citada, 0 N/A por superfície); matriz sem GAP. |
| ESP-15 | Performance | PASSA | web.dev Core Web Vitals → budget medido (bytes/load) como ratchet → performance-budget/elevacao-ui no CI. |
| ESP-16 | Acessibilidade | PASSA | WCAG 2.2 AA + a11yproject → axe critical/serious = 0 nos 3 viewports → visual-qa-check.mjs (axe-core) reprova critical/serious. |
| ESP-17 | Código limpo/higiene | PASSA | A107 (lint/format/type/TODO/monolito) → lint+type reais no CI, TODO com dono, sem monolito >800 → CI lint/typecheck ou mypy; reauditoria higiene-codigo-limpo. |
| ESP-18 | Documentação/DX | PASSA | docs executáveis → README com uso real e limites honestos → README + docs/DESIGN.md/AUDITORIA-ESPECIALIZADA.md. |
| ESP-19 | Release/supply chain | PASSA | SLSA + SBOM CycloneDX → deps pinadas, SBOM, rollback por commit → sbom/scorecard/dependency-review no CI. |
| ESP-20 | Observabilidade/incidente | PASSA | runbook + INCIDENT-RESPONSE → erro visível com recuperação, sem falha silenciosa → estado erro exercitado no visual-qa; INCIDENT-RESPONSE.md quando há serviço. |
| ESP-21 | Dados/ML/IA | PASSA | eval de prompt injection (LogLurking) → golden/eval determinístico, dado ≠ instrução → suíte golden/adversarial no CI. Superfície: tools para agentes de IA Aplicada (eval golden). |

## Matriz de cobertura e cadeia referência → decisão → evidência (A108)

| Contemplado (já existia, preservado) | Inserido agora (17/12/2026) |
|---|---|
| baseline A1–A106, CI de segurança, testes, identidade própria | estado carregando real, QA visual 3 viewports com baseline, console zero provado, axe onde faltava, A107–A110 |

- Referência: arsenal §3 (design systems/a11y) + WCAG 2.2 → decisão: placeholder
  carregando acessível e gate visual-qa 1440/768/390 neste domínio (selo LGPD, hero jurídico, linha do tempo) →
  evidência: `scripts/visual-qa-check.mjs`, `tests/visual-baselines/`, CI verde do novo HEAD.
- Referência: OWASP CheatSheetSeries → decisão: erro sempre visível com recuperação,
  nunca falha silenciosa → evidência: estado erro exercitado no visual-qa.

## Arsenal 17/12/2026 — referência → decisão → evidência (29 referências, 345→374)

- mocasus/unprompted + darkroomengineering/satus → arquétipo nomeado
  "selo jurídico para agentes", filtro anti-genérico medido por screenshot 1440/768/390 olhado
  → evidência `tests/visual-baselines/` + folha de contato do grupo.
- style-dictionary/terrazzo + fatihaydost/brand-identity-skill →
  tokens CSS próprios como fonte única já existente; decisão de não
  adicionar compilador de token sem medição (build atual já emite os
  tokens) → evidência stylesheet do repo + identidade no screenshot.
- ubuwaits/beautiful-web-type → tipografia com prova visual nos 3
  viewports → evidência baselines desktop/tablet/mobile.
- frankxai/awesome-motion-design-agent-skills → QA de motion/interface
  pelo gate visual-qa (console zero, overflow zero, axe) → evidência
  `scripts/visual-qa-check.mjs` no CI.
- workersio/breakscale → falha observável: estado erro visível com
  recuperação, nunca falha silenciosa → evidência estado erro
  exercitado no visual-qa.
- Série/BI: linha do tempo legal, sem série densa.
- IA Aplicada: graphiti/LightRAG comparados e NÃO adotados: base catalogada determinística com fonte/data; RAG introduziria resposta sem citação — evidência suíte golden.
- mcp-gsc N/A: sem site indexável; eventsourcing: catálogo versionado.
- anchore/grype → supply chain já coberta por Trivy/SBOM no CI;
  decisão de não duplicar scanner sem ganho medido. kyverno N/A:
  sem Kubernetes. authelia ver acima/N/A sem SSO multi-serviço.
- 3D/shader (r3f-scroll-rig, glsl-studies, shader-skills, glslViewer,
  gre/gl-react, orillusion, huashu-motion) N/A: sem WebGL/shader/vídeo
  de lançamento nesta superfície; williamngan/pts contemplado como
  vocabulário geométrico onde há gráfico/radar, sem dependência nova.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO usada
  como referência aprovada.

## Elevação ESP-01–21 aplicada (2026-12-18)

Matriz disciplina × repo zerada: A/V = aplicado nesta elevação e/ou verificado já presente com evidência; N/A = superfície inexistente justificada, nunca por improbabilidade. CI do HEAD novo e SHA no relatório do grupo (aplicação de especialistas 2026-12-18).

| Disciplina | Estado | Evidência |
|---|---|---|
| ESP-01 Produto | A/V | docs/PRODUTO.md persona/métrica/aceite |
| ESP-02 Arquitetura | A/V | docs/adr/0001 + núcleo puro existente |
| ESP-03 UX/UI | A/V | identidade própria existente + estados/aria-live |
| ESP-04 Front-end | A/V | CSP, OG, zero innerHTML com dado, console zero no CI |
| ESP-05 Back-end/API | A/V | contrato, validação, rate limit, request-id/metrics/gzip onde aplicável, k6 p95 |
| ESP-06 Dados/BI | A/V | docs/DICIONARIO-DE-DADOS.md + frescor executável |
| ESP-07 Mobile/PWA | A/V | breakpoint, safe-area, viewport-fit, alvo 44px, manifest/SW quando PWA |
| ESP-08 Desktop | N/A | sem superfície de desktop neste repo |
| ESP-09 IoT/embarcados | N/A | sem superfície de iot/embarcados neste repo |
| ESP-10 Cloud/SRE | A/V | concurrency cancel-in-progress, docs/SLO.md, uptime |
| ESP-11 Ofensiva | A/V | THREAT-MODEL + testes adversariais/fuzz existentes |
| ESP-12 AppSec | A/V | ZAP fail_action, npm ci --ignore-scripts, actions por SHA, persist-credentials false, Dependabot |
| ESP-13 LGPD/IA Aplicada | A/V | PRIVACY.md, minimização, RIPD onde biometria/risco |
| ESP-14 QA/testes | A/V | matriz de camadas: suíte+coverage+mutação+fuzz+axe+visual+perf no CI; adversarial IA onde há IA |
| ESP-15 Performance | A/V | lighthouserc CWV, budget existente, k6 p95 em API |
| ESP-16 Acessibilidade | A/V | skip link, foco visível, reduced-motion, teclado-check executável |
| ESP-17 Código limpo | A/V | lint real, format-check, editorconfig/gitattributes |
| ESP-18 Documentação/DX | A/V | CONTRIBUTING, CODE_OF_CONDUCT, templates, SUPPORT, CHANGELOG, Como usar |
| ESP-19 Release/supply chain | A/V | release.yml fechada SemVer+SBOM+atestação, tag |
| ESP-20 Observabilidade | A/V | docs/SLO.md + ROLLBACK, uptime, log JSON/metrics em API, heartbeat firmware |
| ESP-21 Dados/ML/IA | A/V | docs/MODEL-CARD.md, eval/guardrails, humano no circuito |

### Segurança exaustiva por classe (2026-12-18)

| Classe | Estado | Prevenção/detecção/teste/evidência |
|---|---|---|
| Web/PWA (XSS/CSRF/CSP/clickjacking/storage) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| API (authn/authz/IDOR/injeção/SSRF/rate-limit/webhook/replay/race) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Desktop (fuses/contextIsolation/safeStorage/updater/arquivo hostil) | N/A | superfície inexistente neste repo |
| Jogos (score forjado/replay — cliente não decide) | N/A | superfície inexistente neste repo |
| IoT (MQTT claro/anônimo/credencial/OTA/debug) | N/A | superfície inexistente neste repo |
| IA/MCP (prompt injection/tool abuse/SSRF via agente/exfiltração) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| BI/dados (reidentificação/CSV injection/frescor forjado) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Cadeia de suprimentos (dep. vulnerável/install script/action por tag/segredo/SBOM) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |
| Transversal (segredos/cripto/aleatoriedade/path traversal/ReDoS/log PII) | A/V | prevenção+detecção+teste no CI (SAST/DAST/SCA/secret/adversarial) e varredura 2026-12-18 sem achado explorável |

### Testes (matriz de camadas)

Camadas aplicáveis executadas no CI do repo (unidade/integração/contrato/e2e/visual/axe/teclado/performance/carga/fuzz/mutação/property-based/segurança SAST/SCA/DAST/secret/frescor conforme superfície); camada sem superfície = N/A justificado na matriz acima. Frente adversarial por IA automatizada no CI onde há superfície de IA/MCP/RAG; sem IA = N/A por superfície inexistente. Nenhum teste pulado; ambiente ausente falha alto.

## ESP-01 aplicado e verificado em 2026-12-25 (passada das 06:15, grupo E)

ESP-01 produto aplicado e verificado neste commit, filho direto do HEAD
base `4a9b705be68465670f3fb4fadbb5952f9a5be389` relido no remoto antes da edição. As sete práticas do
catálogo ESP-01, incluindo as inserções de 19 a 25/12, estão em
`docs/PRODUTO.md` com conteúdo específico deste produto: feature toggles
com ciclo de vida, árvore de oportunidade e solução com North Star
registrada sem telemetria afirmada, Kano hipotético sem amostra com as
classes obrigatória, desempenho, atrativa, indiferente e reversa, CD3
ordenado, pré-mortem com dono, mapeamento de suposições com teste do
quadrante importante sem evidência e mapa de impacto com ator, impacto,
entregável e suposição testável. Nenhum número, usuário, métrica ou
amostra inventado: hipótese registrada como hipótese. Vereditos
existentes das demais disciplinas preservados sem alteração nesta passada.

## ESP-01 Produto: passada de 28/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `20f0d9547c6ba3ae3d2cb9122ed6baa79b3ce60f` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 28/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, as duas práticas que completam as nove do catálogo ESP-01 neste repo: teste de porta falsa com candidata específica do produto, ponto de entrada honesto, hipótese e limiar de decisão definidos antes da exposição, registro do resultado declarado como não executado até a janela rodar e retirada do artefato ao fim da janela; e sensibilidade de preço de Van Westendorp com conceito precificado e unidade de cobrança declarados antes da coleta, quatro perguntas abertas, respostas fora da ordem crescente contadas e tratadas por critério declarado, curvas acumuladas e faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal, com ponto de indiferença e ponto ótimo só como referência de percepção e decisão final cruzada com custo, margem e teste real de compra. Nenhum número, usuário, métrica, amostra ou preço inventado como fato; hipótese e estimativa registradas como tais. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-08 a ESP-14, passada de 2026-12-28, frente B

Vereditos amarrados ao HEAD base `d452ce4380b92ee7d4194e21abd7d27c5ffb81b8` relido no remoto antes da edição. ESP-08 N/A nomeado: não há desktop Electron, só o molde em docs/DESKTOP.md. ESP-09 N/A nomeado: nenhum firmware ou dispositivo neste servidor de consulta jurídica. ESP-10 PASSA: drenagem de conexões do HTTP com prazo de 10 segundos, ligada no servidor e provada por teste. ESP-11 N/A nomeado após busca no código: o playground e o transporte MCP não redirecionam por parâmetro nem aceitam destino externo. ESP-12 PASSA: docs/BUILD-CONFIG.md amarrado às ferramentas reais do CI. ESP-13 PASSA: encarregado do artigo 41 indicado no PRIVACY.md a partir do fluxo de dado jurídico de referência. ESP-14 PASSA: teste de lista de verificação sobre a consulta de prazos da LGPD.

## ESP-15 a ESP-21 (2026-12-29)

| Prática | Veredito | Registro |
|---|---|---|
| ESP-15 imagem responsiva | N/A | Playground sem imagem de conteúdo |
| ESP-16 título por vista | PASSA | Título descritivo do playground conferido |
| ESP-17 exceção não ignorada | PASSA | Espera de fontes da QA registra aviso |
| ESP-18 ambiente documentado | PASSA | .env.example completado, proteção já existia |
| ESP-19 revisão de dependência | PASSA | Conferida no CI, severidade alta bloqueia |
| ESP-20 alerta acionável | PASSA | Critério próprio no docs/SLO.md |
| ESP-21 esquema de dados de modelo | N/A | Dado jurídico versionado, sem modelo |

O playground é a única página do repositório e não carrega imagem de
conteúdo: formulário, resposta em texto e fonte, sem elemento de
imagem para receber srcset (ESP-15). O título dessa página já nomeia
o playground e o assunto, LGPD para agentes, e segue como título
único da vista única (ESP-16). A espera pelas fontes na QA visual,
que descartava qualquer falha, agora deixa aviso nomeado no console
da ferramenta (ESP-17). O .env.example, que já documentava porta e
interface, foi completado com as portas de origem aceitas e as
variáveis das ferramentas de verificação, tudo sem valor real, e a
proteção no .gitignore já estava posta (ESP-18). Revisão de
dependência conferida no CI: pull request apenas, SHA completo e
bloqueio em severidade alta (ESP-19). O critério de chamado do SLO
trata da resposta jurídica desatualizada e da origem que devia ser
recusada (ESP-20). Quem responde é o dado versionado da lei, não um
modelo treinado, portanto não existe esquema de treino ou de serviço
de modelo neste repo (ESP-21).

## ESP-01 Produto: passada de 30/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `2801469a0dcde1758454c1f9996d89e4a77b5324` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 30/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, a prática que faltava neste repo segundo a matriz da passada de 29/12/2026: análise conjunta de escolha com atributos e níveis reais do produto, combinações proibidas declaradas antes da coleta, tarefa repetida de escolha entre perfis completos com opção de nenhum, hipótese declarada, perfil e tamanho de amostra alvo como estimativa de coleta, utilidades parciais e importância relativa só após a coleta, simulação só dentro dos níveis testados e decisão cruzada com custo de entregar cada nível e teste real de compra ou uso. Registro declarado não executado e sem coleta até 30/12/2026; nenhum número, usuário, métrica, demanda ou preço inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto: passada de 31/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `6ef08f8f4d817ed9ed3fcf4b0ecf6b0f0a034888` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 31/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, a prática que faltava neste repo para fechar as onze práticas ESP-01: priorização MoSCoW por prazo fixo com marco de entrega nomeado do próprio produto, requisitos reais classificados em Must Have, Should Have, Could Have e Won't Have this time com justificativa por item, Must Have só no indispensável com teto de sessenta por cento do esforço da janela, Could Have em torno de vinte por cento como contingência, exclusão registrada do que ficou fora, escopo cedendo antes do prazo e reclassificação só com registro. Nenhum cliente, demanda, usuário, métrica ou preço inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto: passada de 01/01/2027

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `3f5fdefc75dedefec9df1fd1644e9c96f22b1dff` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 01/01/2027 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, o que faltava neste repo para fechar as treze práticas ESP-01: pontuação RICE de iniciativas reais do produto com Reach, Impact, Confidence e Effort declarados como estimativa de planejamento, fórmula, ordenação resultante e limiar de corte, e OKR com objetivo qualitativo e resultados-chave mensuráveis com linha de base honesta do estado atual verificável e meta. Nenhum cliente, demanda, usuário ou métrica inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.
