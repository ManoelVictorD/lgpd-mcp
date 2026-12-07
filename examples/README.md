# Exemplos de configuração — lgpd-mcp

Substitua `/caminho/absoluto/para/lgpd-mcp` pelo caminho real do repositório na sua máquina. O servidor precisa estar compilado (`npm run build`) — o cliente executa `dist/stdio.js`.

| Cliente | Arquivo |
|---|---|
| Claude Desktop | [`claude-desktop/claude_desktop_config.json`](claude-desktop/claude_desktop_config.json) |
| Claude Code | [`claude-code/README.md`](claude-code/README.md) (comando) |
| Cursor | [`cursor/mcp.json`](cursor/mcp.json) |
| VS Code | [`vscode/settings.json`](vscode/settings.json) |
| ChatGPT (Developer Mode) | [`chatgpt/README.md`](chatgpt/README.md) (HTTP streamable) |

Depois de configurar, reinicie o cliente e pergunte, por exemplo: *"Qual é o prazo para comunicar um incidente de segurança à ANPD?"* — a resposta deve vir com fonte (Resolução CD/ANPD nº 15/2024) e data (dados atualizados em 2026-12-07).
