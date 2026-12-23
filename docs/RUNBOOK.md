# Runbook de operacao: lgpd-mcp

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositorio. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositorio nao
tenha.

## Escopo

Servidor MCP somente leitura com a LGPD em JSON versionado
(`data/lgpd.json`), validado com Zod na partida: artigos, prazos,
direitos do titular, sancoes, bases legais e linha do tempo, sempre
com fonte e data. Dados de referencia, nao consultoria juridica.
Transportes stdio e HTTP local; sem dado de usuario, sem banco e
sem segredo. O playground em `public/` e a demonstracao da
interface.

## Subida local

Comandos do README, na raiz do repositorio:

```bash
npm ci
npm run build
npm run data:check
npm test
npm start
```

`npm run data:check` valida `data/lgpd.json` e mostra versao e
revisao antes de subir. `npm start` sobe o stdio e
`npm run start:http` o HTTP local.

## Publicacao

Publicacao e release do repositorio pelo workflow `release.yml`,
com `ci.yml` verde no commit. Nao ha workflow de Pages neste
repositorio: a demonstracao e o playground servido localmente.

## Saude e verificacao

- CI de push: `ci.yml`, `fuzz.yml`, `secret-scan.yml`,
  `scorecard.yml`, `socket.yml` e `pre-commit.yml`.
- Mutacao agendada: `mutacao.yml`.
- Dado desatualizado e o risco central: confira versao e revisao
  com `npm run data:check` a cada subida e a cada mudanca da lei
  ou da ANPD registrada no repositorio.
- Objetivo de `docs/SLO.md`: demonstracao ou servico disponivel e
  integro, com orcamento de erro mensal de 1% das verificacoes de
  uptime quando ha uptime. Falha de deteccao so fecha com recuperacao
  verificada, nunca por silencio.
- Nunca acesse a URL do canario A49, em nenhuma hipotese: ela existe
  para detectar acesso indevido, nao para teste.

## Incidente

- Resposta juridica errada ou dado velho: corrija `data/lgpd.json`
  com fonte e data, rode `npm run data:check` e a suite, e registre
  no CHANGELOG. Nunca responda de memoria sem fonte.
- Reporte de seguranca: canal privado de `SECURITY.md`, resposta em
  ate 7 dias e correcao em ate 30 dias quando exigir correcao.
- Plano completo em `INCIDENT-RESPONSE.md`.
- Registre o observado, o commit em producao e o horario antes de
  corrigir. Correcao entra pelo fluxo normal, com CI verde, nunca por
  edicao direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue publica:
  siga o canal privado de `SECURITY.md`. Duvida de uso e bug sem
  detalhe exploravel seguem os templates citados em `SUPPORT.md`.

## Rollback

1. Identifique a ultima release ou tag boa em GitHub Releases.
2. Restaure o artefato dela sem tocar dado do usuario.
3. Verifique a demonstracao abrindo, o console limpo e a suite verde
   no commit restaurado.
4. Registre causa e correcao no CHANGELOG antes de nova release.
Servico local: voltar para a release anterior e reiniciar o
processo; o JSON versionado volta junto, sem tocar dado do
usuario.
Drill: exercitar este roteiro a cada release maior, como manda
`docs/ROLLBACK.md`.
