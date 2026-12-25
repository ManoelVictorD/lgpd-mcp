# Produto — lgpd-mcp — LGPD para agentes de IA Aplicada, com fonte e data

Servidor MCP de LGPD — artigos, prazos, direitos, sanções e bases legais com fonte e data em cada resposta, para agentes de IA Aplicada brasileiros.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: feature toggles com ciclo de vida (2026-12-25)

Nenhum toggle de experimento ativo hoje, sem hipótese de experimento ligada e sem métrica de guarda coletada. Todo toggle novo nasce registrado com tipo (release, experimento, operação com kill switch ou permissão), dono, prazo de remoção e teste nos dois estados antes de ligar. Experimento só liga com hipótese e métrica de guarda escritas antes. Fonte: Hodgson e Fowler, Feature Toggles, martinfowler.com.

Toggle candidato nomeado: mudança nova da lei ou da ANPD na base, tipo release, dono mantenedor, remoção após entrar como versão datada, teste nos dois estados (versão anterior e nova). Kill switch de operação: voltar à versão anterior se a fonte da mudança cair.

## ESP-01 Produto: árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): respostas sobre a LGPD com fonte e data em cada retorno, sem artigo ou prazo inventado, definição registrada sem telemetria coletada hoje e medição apenas local quando houver.

Oportunidades a partir da dor real:
- agente responde sobre a LGPD com dado velho ou inventado e a lei mudou em 2026
- resposta errada sobre LGPD vira decisão errada e multa de até R$ 50 milhões por infração
- prazo de titular, incidente e sanção são citados de memória, sem artigo nem data
- teto da multa é lido como valor único, quando opera por infração

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| servidor MCP com JSON versionado validado na partida, fonte e data em cada resposta e erro estruturado sem inventar | adotada | dá ao agente a lei com proveniência e recusa o que não está no catálogo |
| documento solto da lei para o agente resumir | descartada | sem estrutura, prazo e sanção voltam a ser citados de memória |
| busca na web em tempo real a cada pergunta | descartada por enquanto | sem fonte estável, prometeria atualidade que não confirma |
| consultoria jurídica automática sobre o caso concreto | descartada | dado de referência não pode virar parecer |

Hipótese: fonte, versão e data em cada resposta fazem o agente citar a base em vez de completar de memória. Teste de suposição: artigo fora do catálogo devolve erro estruturado e nenhum prazo é inventado; limiar hipotético de zero resposta sem fonte nos casos da suíte. Sem amostra de uso coletada.

## ESP-01 Produto: Kano (hipótese, sem amostra)

Classificação hipotética de produto, sem questionário aplicado, sem par funcional e disfuncional coletado e sem coeficiente inventado. Regra de decisão: funcionalidade da classe obrigatória incompleta reprova o lançamento; item das classes indiferente e reversa só permanece ou é recusado com a justificativa registrada na tabela. Fonte: Kano, Seraku, Takahashi e Tsuji, Attractive Quality and Must-Be Quality, 1984.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| fonte, versão dos dados, atualização e próxima revisão em cada resposta | obrigatória | sem proveniência, a resposta volta a ser memória do modelo |
| artigo fora do catálogo devolve erro estruturado, nunca dado inventado | obrigatória | inventar artigo destrói a confiança na base |
| prazos com artigo e resolução citados | desempenho | prazo rastreável gera decisão melhor |
| direitos do titular com como exercer cada um | desempenho | mais direito explicado, menos resposta incompleta |
| linha do tempo da LGPD e da ANPD de 2018 a 2026 | atrativa | mostra a mudança de 2026 sem o agente adivinhar |
| bases legais com quando usar e exemplo | atrativa | transforma lista em escolha fundamentada |
| filtro por tema e palavra chave nas ferramentas | indiferente | conveniência de busca; mantida dentro do catálogo |
| caso recente de sanção citado com data | indiferente | ilustra o teto por infração; justificado com fonte |
| parecer jurídico sobre o caso concreto | reversa | referência viraria consultoria falsa; recusado |
| completar prazo desconhecido com valor plausível | reversa | prazo inventado gera multa real; recusado |

## ESP-01 Produto: CD3 (custo de atraso dividido pela duração)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto (unidade relativa de 1 a 10), sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão, com recálculo quando escopo ou prazo mudar. Fonte: Donald G. Reinertsen, The Principles of Product Development Flow, 2009.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| revisão da base a cada mudança confirmada da lei ou da ANPD | 10 | 1 | 10,00 |
| aviso de próxima revisão vencida na resposta | 9 | 1 | 9,00 |
| exemplos de pergunta por prazo e sanção | 6 | 1 | 6,00 |
| novos artigos só com fonte e data conferidas | 8 | 2 | 4,00 |
| diff legível entre versões dos dados | 5 | 2 | 2,50 |

## ESP-01 Produto: pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, escritas antes da discussão, agrupadas e convertidas em mitigação, sinal de alerta precoce ou decisão registrada com dono. Fonte: Gary Klein, Performing a Project Premortem, Harvard Business Review, setembro de 2007.

- Causa: agente cita prazo velho depois de resolução nova da ANPD. Resposta: mitigação: versão, atualização e próxima revisão em cada resposta; dono: mantenedor.
- Causa: teto de R$ 50 milhões é lido como multa máxima do caso inteiro. Resposta: mitigação: por infração declarado junto ao valor, com caso recente datado; dono: mantenedor.
- Causa: resposta de referência é tratada como consultoria jurídica. Resposta: mitigação: aviso de não consultoria em cada retorno; dono: mantenedor.
- Causa: JSON de dados entra inválido e o servidor responde errado. Resposta: mitigação: validação com Zod na partida, falha alta; dono: mantenedor.
- Causa: artigo novo fora do catálogo é completado de memória pelo agente. Resposta: mitigação: erro estruturado nomeando o fora do catálogo; dono: mantenedor.

## ESP-01 Produto: mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e por evidência observável. Opinião sem observação conta como ausência de evidência. O quadrante importante e sem evidência é testado primeiro, e a decisão de perseverar, pivotar ou encerrar fica registrada com o resultado do teste quando ele rodar. Fonte: David J. Bland e Alexander Osterwalder, Testing Business Ideas, Strategyzer.

| Suposição | Tipo | Importância | Evidência observável | Teste | Decisão registrada |
|---|---|---|---|---|---|
| agente brasileiro precisa da LGPD com fonte e data, não de memória | desejabilidade | alta | sem evidência observável | teste do quadrante importante sem evidência: artigo fora do catálogo devolve erro estruturado | perseverar se nenhum prazo for inventado; corrigir na mesma passada se for |
| mudanças da lei e da ANPD são confirmáveis em fonte pública | factibilidade | alta | parcial, base versionada com próxima revisão declarada | revisar a base a cada mudança confirmada | perseverar sem completar o que não foi confirmado |
| servidor gratuito sustenta manutenção sem receita | viabilidade | média | sem evidência observável | medir esforço de revisão da base por mudança | perseverar enquanto couber em uma passada |
| linha do tempo muda a resposta sobre a ANPD em 2026 | desejabilidade | média | sem evidência observável | teste de pergunta sobre a agência reguladora | pivotar o destaque se a mudança de 2026 não aparecer |

## ESP-01 Produto: mapa de impacto

Objetivo mensurável: toda resposta com fonte, versão e data, nenhum artigo ou prazo inventado e aviso de não consultoria presente, conferido na base validada e na suíte. Sem entrega órfã de objetivo, ator e impacto. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento. Fonte: Gojko Adzic, Impact Mapping, gojko.net.

| Ator | Impacto (mudança de comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| agente de IA Aplicada | responde sobre a LGPD citando fonte e data, sem completar de memória | seis ferramentas com proveniência em cada retorno | suposição testável: artigo fora do catálogo devolve erro estruturado |
| encarregado de dados | confere prazo e sanção antes de decidir | prazos e sanções com artigo citado | suposição testável: todo prazo traz a norma de origem |
| mantenedor | atualiza a base só com mudança confirmada | JSON versionado validado na partida | suposição testável: dado inválido reprova a partida |
| titular de dados | entende os 9 direitos e como exercer cada um | ferramenta de direitos do titular | suposição testável: cada direito traz o como exercer |
