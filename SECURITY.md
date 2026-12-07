# Política de segurança — lgpd-mcp

## Reportar uma vulnerabilidade

Se você encontrar uma falha de segurança, **não abra uma issue pública**.
Reporte por um destes canais:

- **GitHub Security Advisories** do repositório (aba *Security* → *Report a vulnerability*), ou
- e-mail para **victorduarterabelo@gmail.com** com o assunto `[lgpd-mcp] segurança`.

Responderemos em até 7 dias. Pedimos até 30 dias para corrigir antes da
divulgação pública, quando a falha exigir correção.

## O que este projeto NÃO tem

- **Nenhum segredo:** não há chave de API, token ou senha em lugar nenhum. Os dados são um JSON estático no repositório. O `.env.example` é vazio e documentado.
- **Nenhuma escrita:** as 6 tools são somente leitura. Nenhuma tool escreve, deleta ou executa nada no sistema.
- **Nenhum dado persistido:** nada vai para disco além do JSON de dados (público, versionado). O rate limiting vive só na memória do processo.
- **Nenhum acesso a arquivo, variável de ambiente ou processo:** as tools só leem o JSON validado em memória.
- **Nenhum dado de usuário:** o servidor não coleta, não armazena e não transmite dado pessoal de ninguém.

## O que este projeto TEM (e como é mitigado)

| Risco | Mitigação |
|---|---|
| Transporte HTTP sem autenticação na v1 | Escuta em `127.0.0.1` por padrão; README avisa para não expor na internet; auth é evolução documentada |
| Dado jurídico errado (o ativo do projeto) | JSON versionado com Zod na partida (o servidor não sobe com dado inválido) + testes dourados que travam os valores + revisão mensal registrada em `meta.proxima_revisao_em` |
| Descrição de tool como superfície de ataque | Descrições são dados, não instruções — nenhuma diz ao modelo o que fazer |
| Entrada maliciosa numa tool | Validação Zod em cada tool (tipo, formato, faixa, tamanho) + erro estruturado sem eco de payload hostil |
| Abuso (martelar as tools) | Rate limiting por tool (120/min) e por IP (120/min), com 429 + `Retry-After` |
| Resposta gigante / payload gigante | Teto de resposta de 256 KB (M3); limite de payload HTTP de 1 MB (413); timeout de 30 s (A20) |
| Saída como dado não confiável (prompt injection indireto) | Toda resposta de sucesso carrega o campo `marcacao_seguranca` (M4): o dado é marcado como dado de referência, não como instrução — em texto JSON e em `structuredContent`; a defesa final vive no cliente MCP — o README documenta isso |

Ver também [`THREAT-MODEL.md`](THREAT-MODEL.md) e [`INCIDENT-RESPONSE.md`](INCIDENT-RESPONSE.md) (plano de resposta a incidente).

## Dependências

Dependabot ativo (npm + GitHub Actions). O CI roda Gitleaks com varredura
de **histórico completo** — qualquer segredo commitado por engano bloqueia
o pipeline.
