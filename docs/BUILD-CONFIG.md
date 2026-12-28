# Configuração aprovada de construção: lgpd-mcp

Registro de 2026-12-28, prática PW.6 do NIST SSDF, para o servidor MCP em TypeScript que responde sobre a LGPD com fonte e data.

## Configuração aprovada

- Node maior ou igual a 24.24.0, TypeScript estrito com tsc sem emissão para conferir e build separado para publicar, dependências travadas no package-lock.json.
- Vitest com cobertura sobre src e pisos de 92 por cento de instruções, 78 de ramificações, 92 de funções e 93 de linhas; stdio, http-server e check-data ficam fora da cobertura por serem pontos de entrada.
- ESLint sobre src, Stryker em workflow próprio de mutação e fuzz com configuração Vitest separada para o parser de artigo.
- CI com Gitleaks, Trivy, Semgrep, CodeQL, npm audit, Socket, Zizmor, SBOM e Scorecard; Actions fixadas por SHA completo e lockfile de workflows conferido.
- O dado jurídico vive em data/lgpd.json e é validado na subida do processo; construção não chama rede nem embute chave.
- Artefato aprovado é o pacote Node com os dois transportes, stdio e HTTP local, sem imagem de contêiner.

## Achados triados nesta passada

- Achado: http-server.ts fora da cobertura significa que a drenagem nova de conexões precisa de módulo próprio testado, e foi assim que ela entrou nesta passada.
- Achado: o playground chama a ponte local /api/call sem autenticação. Decisão: continua restrito a loopback com origem e Host conferidos, fora de qualquer exposição pública aprovada.
- Achado: nenhuma dependência foi trocada; o SDK MCP em duas linhas de pacote exige teste de protocolo a cada atualização.
