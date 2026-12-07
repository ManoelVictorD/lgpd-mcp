# Plano de resposta a incidente — lgpd-mcp (baseline A26)

Plano do que fazer quando uma vulnerabilidade ou incidente for encontrado
no lgpd-mcp (servidor MCP de LGPD — 6 tools somente leitura, dados
estáticos em `data/lgpd.json`, transportes stdio e HTTP local, sem dado
de usuário, sem banco, sem segredo, sem Docker). O resumo de 5 pontos
está em `SECURITY.md`; o canal de reporte está lá também.

Última atualização: 2026-12-07 (v1.0.0).

## 1. Quem age

- **Responsável:** o mantenedor, Manoel Victor Duarte
  (victorduarterabelo@gmail.com).
- Não há equipe de plantão: o mantenedor é o primeiro (e único)
  respondente. Se ele estiver indisponível por mais de 24 h num incidente
  crítico, a Pôti (agente) executa a contenção descrita abaixo e registra
  tudo para revisão dele.
- **Quem pode reportar:** qualquer usuário, pelo canal descrito em
  `SECURITY.md`. O reporte é tratado como confidencial até a correção.

## 2. Classificação

| Severidade | Exemplos |
|---|---|
| Crítica — dado jurídico errado em produção, execução remota de código, segredo vazado | Artigo, prazo ou sanção com valor errado no `data/lgpd.json` já publicado; RCE via dependência; segredo commitado por engano (o Gitleaks deveria ter bloqueado) |
| Alta — falha que compromete a confiança no dado ou a disponibilidade | Validação Zod burlada (o servidor sobe com dado inválido); rate limiting inoperante (rajada derruba o processo); CORS liberado por engano |
| Média/baixa — impacto limitado ou teórico | CVE sem correção numa dependência de desenvolvimento; erro que vaza detalhe interno sem dado pessoal; alerta de dependência sem exploração conhecida |

## 3. Como conter

| Situação | Contenção imediata |
|---|---|
| Dado jurídico errado publicado (artigo, prazo, sanção, base) | Corrigir o `data/lgpd.json`, subir `meta.versao`, rodar `npm run data:check` + `npm test` (os testes dourados travam os valores); publicar a correção; avisar no README/CHANGELOG que a versão anterior tinha o dado errado e qual era o erro |
| Segredo vazado no repo | Girar o segredo onde ele vive (não há segredo neste projeto por desenho — se aparecer, é erro de commit); remover do histórico só se o Gitleaks não tiver bloqueado; verificar o histórico com `gitleaks detect --no-git -v` |
| Vulnerabilidade no código (tool, servidor HTTP, playground) | Corrigir, rodar a suíte completa + teste adversário (`src/__tests__/adversario.test.ts`), publicar a correção; se não houver correção imediata, desabilitar a tool ou a rota afetada |
| Dependência vulnerável | Atualizar para a versão corrigida; se não houver correção, avaliar remover ou substituir a dependência; registrar exceção com prazo no `THREAT-MODEL.md` |
| Servidor HTTP exposto na internet (erro de operação) | O servidor escuta em `127.0.0.1` por desenho — se alguém o expôs, parar o processo, revisar a configuração de rede e documentar o ocorrido; expor o HTTP exige TLS + auth (evolução documentada) |
| Abuso / DoS local (rajada nas tools) | O rate limiting (120/min por tool e por IP, 429 + Retry-After) é a contenção; se estiver inoperante, é falha crítica — corrigir em até 24 h |

## 4. Prazos

- **Crítica:** conter em até **24 h** após a confirmação.
- **Alta:** corrigir em até **7 dias**.
- **Média/baixa:** corrigir em até **30 dias** (ou registrar exceção com
  prazo, como as exceções do `THREAT-MODEL.md`).

## 5. Como comunicar

- **Usuário afetado (se houver dado afetado):** neste projeto não há dado
  de usuário — mas se uma versão publicada devolveu dado jurídico errado,
  o aviso vai no README/CHANGELOG após a correção, dizendo qual era o
  erro e qual é o valor certo (nunca antes da correção — não se divulga
  falha sem correção).
- **Público:** se a vulnerabilidade for em código aberto, o aviso vai no
  `SECURITY.md`/`CHANGELOG` após a correção.
- **Sem dado afetado:** não há comunicação externa; o registro interno
  basta.
- **LGPD:** este servidor não trata dado pessoal de ninguém; se um
  incidente futuro passar a envolver dado pessoal, avaliar a comunicação
  à ANPD e aos titulares conforme os arts. 48 e 41 da LGPD — decisão do
  mantenedor, registrada no post-mortem.

## 6. Como registrar

- Post-mortem curto no `THREAT-MODEL.md` (nova entrada na tabela de
  auditoria ou atualização da exceção): o que aconteceu, causa raiz, o
  que mudou (código, processo, exceção).
- Preservar evidências antes de corrigir: logs relevantes, versão afetada
  (commit), relatório do scanner (Trivy, Semgrep ou Dependabot).
- Nunca apagar log ou trilha de auditoria para "limpar" o incidente.
