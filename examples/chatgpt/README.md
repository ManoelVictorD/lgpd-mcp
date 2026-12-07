# ChatGPT (Developer Mode) — lgpd-mcp

O ChatGPT conecta servidores MCP remotos via HTTP streamable. Rode o servidor HTTP local antes:

```bash
npm run start:http
# MCP em http://127.0.0.1:3000/mcp
```

No ChatGPT (Developer Mode), conecte o servidor MCP em:

```
http://127.0.0.1:3000/mcp
```

> O servidor escuta em `127.0.0.1` por padrão. Não exponha na internet sem autenticação — a v1 não tem auth.
