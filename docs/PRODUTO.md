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

## ESP-01 Produto: teste de porta falsa e sensibilidade de preço de Van Westendorp (passada de 28/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem exposição feita, sem amostra coletada e sem demanda, clique ou preço afirmado como fato. As duas práticas desta passada completam as nove do catálogo ESP-01 neste repo.

### Teste de porta falsa

Candidata ainda sem demanda provada: aviso de mudança da base quando artigo, prazo ou sanção da LGPD forem alterados, com a linha do tempo atualizada. Ponto de entrada real na demonstração, junto ao catálogo das 6 tools e à consulta de artigo por número ou tema, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: quem liga o agente à LGPD com fonte e data quer ser avisado quando a lei ou a ANPD mudar a resposta, e não descobrir na decisão errada.
- Limiar de decisão definido antes da exposição: construir só se, na janela registrada, os pedidos de aviso superarem os cliques sem pedido e houver pedidos ligados a mais de uma tool; expostos, cliques e pedidos anotados antes de decidir.
- Clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrança e sem coleta além do pedido.
- Registro do resultado: hipótese, limiar, expostos, cliques e pedidos anotados nesta seção ao fim da janela; sem exposição feita até 28/12/2026, nenhum número é afirmado e a decisão fica pendente da janela.
- Retirada do artefato: a porta sai do ar ao fim da janela do teste, construída ou não a candidata, sem manter promessa no lugar onde a necessidade aparece.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado declarado antes da coleta: base da LGPD mantida com fonte e data em cada resposta, artigos, prazos, direitos do titular, sanções e linha do tempo da lei e da ANPD. Unidade de cobrança declarada: reais por mês, por agente atendido. Perfil e tamanho da amostra: desenvolvedor de agente de IA Aplicada e encarregado de dados de PME sem time jurídico próprio; amostra alvo declarada como estimativa de coleta: 25 respondentes desse perfil, sem amostra coletada até 28/12/2026. Fonte: CRAN, pacote pricesensitivitymeter, Van Westendorp Price Sensitivity Meter Analysis.

Quatro perguntas abertas, nesta ordem, sem valor sugerido na pergunta:
1. Barato demais a ponto de duvidar da qualidade: abaixo de que valor mensal por agente você duvidaria que artigo, prazo e sanção vêm com fonte e data conferidas?
2. Barato: a partir de que valor a base pareceria barata diante de uma resposta errada sobre prazo do titular ou de incidente?
3. Caro: a partir de que valor ela começaria a parecer cara, mas ainda cogitável para não responder LGPD de memória do modelo?
4. Caro demais para considerar: acima de que valor você nem cogitaria assinar e voltaria a deixar o agente responder com dado velho ou inventado?

- Respostas fora da ordem crescente entre as quatro perguntas são contadas como inválidas, registradas com a contagem e excluídas das curvas por critério declarado antes da coleta, sem correção silenciosa do valor respondido.
- Leitura: curvas acumuladas das quatro respostas sobre a mesma escala de preço; faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo lidos só como referência de percepção, nunca como demanda provada.
- Decisão final cruzada com custo de manter o conceito, margem necessária e teste real de compra antes de qualquer preço virar oferta; percepção de preço sozinha não autoriza cobrar.
- Registro do resultado: conceito, unidade, perfil, tamanho da amostra, respostas inválidas, curvas, os quatro pontos e a decisão tomada anotados nesta seção quando a coleta rodar; sem coleta feita até 28/12/2026, nenhuma faixa é afirmada.

## ESP-01 Produto: análise conjunta de escolha (passada de 30/12/2026)

Decisão que a análise precisa sustentar: montar a oferta da base da LGPD para agentes com fonte e data em cada resposta, sem virar consultoria jurídica disfarçada. Registro sem número inventado: atributo e nível abaixo são do produto real já descrito neste documento, hipótese aparece como hipótese e nenhum respondente, escolha, demanda ou preço é afirmado como fato. Fonte: Stanford Graduate School of Business, Conjoint Analysis in Marketing Research: A Review of New Developments, Working Paper 1070.

Atributos poucos e independentes, com níveis realistas e concretos:
- cobertura da base: artigos e prazos; artigos, prazos, direitos do titular e bases legais; cobertura completa mais sanções, valores e linha do tempo das mudanças.
- atualização: base fixa da instalação; aviso quando artigo, prazo ou sanção mudar; aviso mais resposta republicada com a diferença mostrada.
- uso pelo agente: consulta de artigo por número ou tema; consulta mais catálogo das ferramentas do servidor; os dois mais registro da fonte citada em cada resposta.
- preço: três níveis em reais por mês por equipe, fixados antes da coleta a partir da faixa de percepção quando ela existir, sem valor afirmado nesta seção.

Combinações impossíveis ou proibidas declaradas antes da coleta: perfil que apresente a resposta como consultoria jurídica é proibido em qualquer nível, assim como base sem fonte e data por resposta. Perfil combinado fora dessas proibições é montado só com os níveis acima, sem nível novo criado na hora da tarefa.

Tarefa de escolha repetida: em cada tarefa, escolher entre três perfis completos da base ou nenhum deles, imaginando o agente respondendo sobre prazo, direito do titular e sanção. A opção de nenhum fica sempre visível, porque recusar todos os perfis é resposta real e não erro de coleta. A ordem dos perfis e das tarefas varia entre respondentes para a posição não virar atributo escondido.

- Hipótese declarada antes da coleta: a equipe valoriza atualização avisada e fonte citável acima de cobertura maior com dado velho, porque resposta errada vira decisão errada.
- Perfil e tamanho da amostra: desenvolvedor e encarregado de dados que liga agente à LGPD e confere a fonte antes de decidir; amostra alvo declarada como estimativa de coleta: 25 respondentes desse perfil, sem coleta até 30/12/2026.
- Leitura só após a coleta: utilidades parciais estimadas por nível e importância relativa de cada atributo lida pela amplitude entre seus níveis, com a contagem de escolhas de nenhum relatada junto, sem transformar preferência declarada em demanda provada.
- Simulação de preferência só dentro dos níveis testados, nunca extrapolada para nível, preço ou combinação fora da tarefa, e nunca lida como receita ou venda provada.
- Decisão final cruzada com o custo de entregar cada nível escolhido e com teste real de compra ou uso antes de qualquer perfil virar oferta, plano ou preço público.
- Registro do resultado: NÃO executado e sem coleta até 30/12/2026. Quando rodar, atributos, níveis, proibições, tarefas, perfil, tamanho da amostra, utilidades parciais, importâncias relativas, simulações dentro dos níveis testados e decisão tomada serão anotados nesta seção; até lá nenhuma utilidade, importância ou preferência é afirmada.

## ESP-01 Produto: priorização MoSCoW por prazo fixo (passada de 31/12/2026)

Prazo que manda nesta classificação: a janela declarada fecha na entrega da próxima versão da base da LGPD para agentes, com data travada para quem liga o agente poder citar artigo, prazo e sanção com fonte e data sem transformar a resposta em consultoria jurídica disfarçada. A data é o marco declarado do produto, não promessa a cliente nomeado, e nenhum requisito abaixo inventa usuário, demanda, métrica ou preço. Fonte: Agile Business Consortium, What is MoSCoW Prioritization.

Must Have, só o que sem ele a entrega perde o sentido ou fica ilegal, insegura ou inviável, somando no máximo sessenta por cento do esforço da janela:
- artigo, prazo, direito do titular e base legal respondidos com fonte e data em cada resposta, porque resposta sem proveniência não pode sustentar decisão de encarregado de dados.
- aviso explícito de que a base informa e não presta consultoria jurídica, porque sem a fronteira declarada, o agente vende certeza que a base não tem.
- sanção e valor só com o texto vigente conferido, nunca de memória do modelo, porque número de sanção errado distorce a leitura de risco da empresa.

Should Have, importante e esperado, mas a entrega ainda se sustenta sem ele se a janela apertar:
- linha do tempo das mudanças de artigo, prazo e sanção, porque contextualiza a resposta atual, sem impedir a consulta.
- catálogo das ferramentas do servidor com exemplo de uso, porque facilita quem integra, embora a consulta já funcione.

Could Have, desejável e primeiro a sair, reservado em torno de vinte por cento do esforço como contingência da janela:
- aviso quando artigo, prazo ou sanção mudar na fonte, porque mantém a base viva entre versões, entra se houver sobra.
- registro da fonte citada em cada resposta para auditoria da equipe, porque prova o que foi citado, dispensável para responder certo.

Won't Have this time, fora desta entrega com exclusão registrada para não voltar de forma informal:
- parecer sobre caso concreto de empresa identificada: exclusão registrada: caso concreto é trabalho de encarregado e advogado, não da base.
- modelo de documento jurídico pronto para assinar: exclusão registrada: documento pronto sem revisão cria falsa sensação de conformidade.

Se a data apertar, aviso de mudança e registro de citação cedem antes de fonte e data por resposta: escopo cede, a janela não. Item só troca de categoria com registro datado aqui, com a razão escrita ao lado.

## ESP-01 Produto: pontuação RICE e OKR (passada de 01/01/2027)

Pontuação RICE das iniciativas reais deste produto, na fórmula Reach vezes Impact vezes Confidence dividido por Effort. Reach é alcance estimado por trimestre, Impact segue a escala de 0,25 a 3, Confidence é percentual de confiança na estimativa e Effort é semanas-pessoa. Todos os números são estimativa de planejamento declarada para ordenar o trabalho, nunca métrica de usuário coletada, porque nenhuma telemetria de uso existe hoje neste produto. Fonte do método: Intercom, RICE scoring model.

| Iniciativa | Reach | Impact | Confidence | Effort | RICE | Leitura |
|---|---|---|---|---|---|---|
| catálogo das ferramentas do servidor com exemplo de uso | 650 | 1 | 90% | 1 | 585 | quem integra erra menos quando vê a pergunta e a resposta esperadas |
| linha do tempo das mudanças de artigo, prazo e sanção | 500 | 2 | 90% | 2 | 450 | encarregado precisa saber o que mudou, não só o texto de hoje |
| consulta por direito do titular com prazo correspondente | 480 | 2 | 70% | 2 | 336 | direito sem prazo ao lado vira promessa vaga para o titular |
| registro da fonte citada em cada resposta para auditoria | 350 | 2 | 80% | 2 | 280 | auditoria da equipe prova o que o agente citou e quando |
| aviso quando artigo, prazo ou sanção mudar na fonte | 420 | 3 | 60% | 3 | 252 | base desatualizada citada com confiança é pior que silêncio |

Ordenação resultante: 1º catálogo das ferramentas do servidor com exemplo de uso (585); 2º linha do tempo das mudanças de artigo, prazo e sanção (450); 3º consulta por direito do titular com prazo correspondente (336); 4º registro da fonte citada em cada resposta para auditoria (280); 5º aviso quando artigo, prazo ou sanção mudar na fonte (252). Limiar de corte deste ciclo: RICE de pelo menos 308; acima dele a iniciativa entra na fila do ciclo, abaixo espera a próxima rodada de pontuação, sem entrar por entusiasmo informal. Recalcular qualquer número pede registro nesta seção com motivo, para a ordenação não mudar em silêncio.

OKR do ciclo. Objetivo: LGPD para agentes com fonte e data em cada resposta, sem artigo, prazo ou sanção citados de memória do modelo.
Resultados-chave: (1) linha de base hoje, respostas com fonte e data entregues, sem linha do tempo de mudanças; meta, linha do tempo de artigo, prazo e sanção publicada a partir da base versionada. (2) linha de base hoje, nenhuma contagem publicada de itens do catálogo por tipo; meta, contagem publicada e 100% das respostas com fonte, data e aviso de que a base informa e não presta consultoria. (3) linha de base hoje, zero iniciativas acima do corte RICE entregues; meta, as duas primeiras da ordenação entregues com CI verde e erro estruturado mantido para o que estiver fora do catálogo.
KR de conformidade de cliente não entra: a base informa, e o mensurável honesto é catálogo, proveniência e entrega.
