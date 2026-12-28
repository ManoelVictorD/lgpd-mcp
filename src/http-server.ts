#!/usr/bin/env node
import { createServer as createHttpServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { createMcpHandler } from "@modelcontextprotocol/server";
import {
  toNodeHandler,
  type NodeIncomingMessageLike,
} from "@modelcontextprotocol/node";
import { z } from "zod";
import { createServer } from "./server.js";
import { instalarEncerramentoGracioso } from "./encerramento-http.js";
import { SERVER_NAME, VERSION } from "./version.js";
import { loadData } from "./data.js";
import {
  consultaArtigoHandler,
  artigoInputSchema,
} from "./tools/artigo.js";
import {
  consultaPrazosHandler,
  prazosInputSchema,
} from "./tools/prazos.js";
import {
  direitosDoTitularHandler,
  direitosInputSchema,
} from "./tools/direitos.js";
import {
  sancoesEValoresHandler,
  sancoesInputSchema,
} from "./tools/sancoes.js";
import {
  basesLegaisHandler,
  basesLegaisInputSchema,
} from "./tools/bases-legais.js";
import {
  linhaDoTempoHandler,
  linhaDoTempoInputSchema,
} from "./tools/linha-do-tempo.js";

/**
 * Transporte Streamable HTTP (remoto, `/mcp`) + playground (`/`) +
 * ponte local de testes (`/api/*`).
 *
 * ATENÇÃO — uso local ou rede confiável apenas. Sem auth, qualquer um
 * que alcance a porta pode chamar as 6 tools (que são só leitura de
 * dados de referência da LGPD, mas o acesso irrestrito não deve ser
 * exposto na internet). Por isso o servidor escuta em 127.0.0.1 por
 * padrão; para ouvir em outra interface, defina HOST explicitamente.
 * Auth é uma evolução documentada (ver docs/architecture.md).
 *
 * Controles deste servidor (baseline, seção MCP):
 * - M5: CORS restrito — só origem local (localhost/127.0.0.1/[::1])
 *   NA PORTA deste servidor (ou ausência de Origin: curl, mesmo host);
 *   outra origem/porta → 403. Host também é validado (DNS rebinding):
 *   Host não-local → 403, enquanto o servidor escuta em loopback.
 * - A7: security headers em TODA resposta (CSP restritiva, sem
 *   `unsafe-inline`/`unsafe-eval`; o playground usa CSS/JS em arquivos
 *   separados, nunca inline). HSTS é N/A aqui: o servidor é HTTP em
 *   loopback, sem TLS — registrado no THREAT-MODEL.
 * - M2: rate limiting por IP e por tool (120/min) com 429 + Retry-After,
 *   inclusive no endpoint /mcp (initialize/tools/call em flood → 429).
 * - A20: timeout de 30 s e limite de payload de 1 MB (413 acima disso),
 *   inclusive corpo chunked sem Content-Length (maxRequestBodySize).
 * - A8: erro sem vazar informação — respostas de erro são genéricas.
 *
 * A ponte `/api/call` existe só para o playground: ela chama os MESMOS
 * handlers das tools MCP (mesma validação, mesmo rate limiting, mesma
 * resposta com fonte e data). Não é uma API pública — é local, e o
 * caminho canônico continua sendo o protocolo MCP em `/mcp`.
 */

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? "127.0.0.1";
const MAX_BODY_BYTES = 1 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 120;

loadData();

const handler = createMcpHandler(() => createServer(), {
  maxRequestBodySize: MAX_BODY_BYTES,
  onerror: (error) => {
    console.error(`[lgpd-mcp] erro no handler HTTP: ${error.message}`);
  },
});
// Sem maxRequestBodySize aqui, corpo chunked (sem Content-Length) só
// batia no teto de 4 MiB do SDK — acima do teto de 1 MB deste servidor.
const nodeHandler = toNodeHandler(handler, {
  maxRequestBodySize: MAX_BODY_BYTES,
});

const PUBLIC_DIR = new URL("../public/", import.meta.url);

const STATIC_FILES: Record<
  string,
  { file: string; contentType: string }
> = {
  "/": { file: "playground.html", contentType: "text/html; charset=utf-8" },
  "/playground.css": { file: "playground.css", contentType: "text/css" },
  "/playground.js": { file: "playground.js", contentType: "text/javascript" },
};

const TOOLS = [
  {
    name: "consulta_artigo",
    title: "Consulta de artigo da LGPD",
    description:
      "Consulta de artigo da LGPD por número (ex.: '7', '18', '52', '55-A') ou por tema (ex.: 'direitos', 'sancoes', 'anpd').",
    inputSchema: artigoInputSchema,
    call: (args: unknown) =>
      consultaArtigoHandler(
        args as Parameters<typeof consultaArtigoHandler>[0],
      ),
  },
  {
    name: "consulta_prazos",
    title: "Prazos da LGPD e da ANPD",
    description:
      "Resposta ao titular (15 dias), comunicação de incidente (3 dias úteis) e os demais prazos catalogados.",
    inputSchema: prazosInputSchema,
    call: (args: unknown) =>
      consultaPrazosHandler(
        args as Parameters<typeof consultaPrazosHandler>[0],
      ),
  },
  {
    name: "direitos_do_titular",
    title: "Direitos do titular",
    description:
      "Os 9 direitos do titular do art. 18 da LGPD, explicados, com como exercer cada um.",
    inputSchema: direitosInputSchema,
    call: (args: unknown) =>
      direitosDoTitularHandler(
        args as Parameters<typeof direitosDoTitularHandler>[0],
      ),
  },
  {
    name: "sancoes_e_valores",
    title: "Sanções e valores",
    description:
      "As 9 sanções do art. 52, o teto da multa (R$ 50 milhões por infração) e a dosimetria da Resolução CD/ANPD nº 4/2023.",
    inputSchema: sancoesInputSchema,
    call: (args: unknown) =>
      sancoesEValoresHandler(
        args as Parameters<typeof sancoesEValoresHandler>[0],
      ),
  },
  {
    name: "bases_legais",
    title: "Bases legais",
    description:
      "As 10 bases do art. 7º (dados comuns) e as 8 hipóteses do art. 11 (dados sensíveis), com quando usar e exemplo.",
    inputSchema: basesLegaisInputSchema,
    call: (args: unknown) =>
      basesLegaisHandler(args as Parameters<typeof basesLegaisHandler>[0]),
  },
  {
    name: "linha_do_tempo_lgpd",
    title: "Linha do tempo da LGPD e da ANPD",
    description:
      "De 2018 (sanção da lei) a 2026 (a ANPD vira agência reguladora): marcos, resoluções e casos, com fonte.",
    inputSchema: linhaDoTempoInputSchema,
    call: (args: unknown) =>
      linhaDoTempoHandler(
        args as Parameters<typeof linhaDoTempoHandler>[0],
      ),
  },
] as const;

function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=()",
  );
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>,
): void {
  setSecurityHeaders(res);
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/** Portas de Origin aceitas além da do servidor (ex.: playground em dev
 * servido por outra porta local): LGPD_MCP_ALLOWED_ORIGIN_PORTS=5173,8080. */
const ALLOWED_ORIGIN_PORTS = new Set(
  (process.env.LGPD_MCP_ALLOWED_ORIGIN_PORTS ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p !== ""),
);

function isLoopbackHostPort(hostname: string, port: string): boolean {
  return (
    LOOPBACK_HOSTNAMES.has(hostname.toLowerCase()) &&
    (port === "" || port === String(PORT) || ALLOWED_ORIGIN_PORTS.has(port))
  );
}

/**
 * Origem permitida: ausente (curl/cliente MCP nativo) ou loopback NA
 * PORTA deste servidor. `http://localhost:9999` é outro aplicativo
 * local qualquer — não é o playground deste servidor (auditoria 12/12).
 * `[::1]` é loopback legítimo e passa.
 */
function isAllowedOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  try {
    const url = new URL(origin);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.username === "" &&
      url.password === "" &&
      isLoopbackHostPort(url.hostname, url.port)
    );
  } catch {
    return false;
  }
}

/**
 * Host válido (proteção contra DNS rebinding): enquanto o servidor
 * escuta em loopback, o Host tem que ser loopback na porta do servidor
 * — `Host: evil.com` apontando para 127.0.0.1 não passa. Se o operador
 * definiu HOST não-loopback explicitamente, ele assumiu a exposição e
 * a checagem é desligada (documentado no README/THREAT-MODEL).
 */
function isAllowedHost(req: IncomingMessage): boolean {
  if (!LOOPBACK_HOSTNAMES.has(HOST.toLowerCase())) return true;
  const host = req.headers.host;
  if (host === undefined || /[@/\\?#\s]/.test(host)) return false;
  try {
    const url = new URL(`http://${host}`);
    return isLoopbackHostPort(url.hostname, url.port);
  } catch {
    return false;
  }
}

const ipCalls = new Map<string, number[]>();

function checkIpRateLimit(ip: string, tool: string): boolean {
  const key = `${ip}:${tool}`;
  const now = Date.now();
  // Poda ocasional: o mapa não cresce para sempre com IPs antigos.
  if (ipCalls.size > 5000) {
    for (const [k, v] of ipCalls) {
      if (v.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) ipCalls.delete(k);
    }
  }
  const timestamps = ipCalls.get(key) ?? [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipCalls.set(key, recent);
    return false;
  }
  recent.push(now);
  ipCalls.set(key, recent);
  return true;
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("payload_muito_grande"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", () => {
      reject(new Error("erro_leitura"));
    });
  });
}

const callBodySchema = z.object({
  tool: z.string().min(1),
  arguments: z.record(z.string(), z.unknown()).optional(),
});

const server = createHttpServer((req, res) => {
  void (async () => {
    try {
      const url = new URL(
        req.url ?? "/",
        `http://${req.headers.host ?? "127.0.0.1"}`,
      );

      if (!isAllowedOrigin(req)) {
        sendJson(res, 403, { erro: "origem_nao_permitida" });
        return;
      }
      if (!isAllowedHost(req)) {
        sendJson(res, 403, { erro: "host_nao_permitido" });
        return;
      }

      if (url.pathname === "/mcp") {
        // Rate limit também no /mcp: initialize/tools/call em flood
        // (150 chamadas seguidas passavam sem limite — auditoria 12/12).
        const ip = req.socket.remoteAddress ?? "desconhecido";
        if (!checkIpRateLimit(ip, "mcp")) {
          setSecurityHeaders(res);
          res.writeHead(429, {
            "content-type": "application/json",
            "Retry-After": "60",
          });
          res.end(JSON.stringify({ erro: "limite_excedido" }));
          return;
        }
        const contentLength = Number(req.headers["content-length"] ?? 0);
        if (contentLength > MAX_BODY_BYTES) {
          sendJson(res, 413, { erro: "payload_muito_grande" });
          return;
        }
        // O handler do SDK define os próprios headers da resposta MCP;
        // os headers de segurança do servidor são somados antes.
        setSecurityHeaders(res);
        void nodeHandler(req as NodeIncomingMessageLike, res);
        return;
      }

      if (url.pathname === "/health" && req.method === "GET") {
        sendJson(res, 200, {
          ok: true,
          name: SERVER_NAME,
          version: VERSION,
        });
        return;
      }

      const staticFile = STATIC_FILES[url.pathname];
      if (staticFile !== undefined && req.method === "GET") {
        setSecurityHeaders(res);
        res.writeHead(200, { "content-type": staticFile.contentType });
        res.end(
          readFileSync(new URL(staticFile.file, PUBLIC_DIR), "utf8"),
        );
        return;
      }

      if (url.pathname === "/api/tools" && req.method === "GET") {
        sendJson(res, 200, {
          tools: TOOLS.map((t) => ({
            name: t.name,
            title: t.title,
            description: t.description,
            inputSchema: z.toJSONSchema(t.inputSchema),
          })),
        });
        return;
      }

      if (url.pathname === "/api/call" && req.method === "POST") {
        const ip = req.socket.remoteAddress ?? "desconhecido";
        let bodyText: string;
        try {
          bodyText = await readBody(req);
        } catch {
          sendJson(res, 413, { erro: "payload_muito_grande" });
          return;
        }
        let body: unknown;
        try {
          body = JSON.parse(bodyText) as unknown;
        } catch {
          sendJson(res, 400, { erro: "corpo_invalido" });
          return;
        }
        const parsed = callBodySchema.safeParse(body);
        if (!parsed.success) {
          sendJson(res, 400, { erro: "corpo_invalido" });
          return;
        }
        const tool = TOOLS.find((t) => t.name === parsed.data.tool);
        if (tool === undefined) {
          sendJson(res, 400, { erro: "tool_desconhecida" });
          return;
        }
        if (!checkIpRateLimit(ip, tool.name)) {
          setSecurityHeaders(res);
          res.writeHead(429, {
            "content-type": "application/json",
            "Retry-After": "60",
          });
          res.end(JSON.stringify({ erro: "limite_excedido" }));
          return;
        }
        const argsParsed = tool.inputSchema.safeParse(
          parsed.data.arguments ?? {},
        );
        if (!argsParsed.success) {
          sendJson(res, 400, {
            erro: "argumentos_invalidos",
            detalhe: argsParsed.error.issues
              .map((i) => `${i.path.join(".")}: ${i.message}`)
              .join("; "),
          });
          return;
        }
        const result = await tool.call(argsParsed.data);
        const first = result.content[0];
        const text =
          first !== undefined && "text" in first ? first.text : "{}";
        sendJson(res, 200, {
          isError: result.isError ?? false,
          result: JSON.parse(text) as Record<string, unknown>,
        });
        return;
      }

      sendJson(res, 404, { erro: "rota_nao_encontrada" });
    } catch {
      // A8: erro genérico para o chamador; o detalhe fica no stderr.
      console.error("[lgpd-mcp] erro interno no servidor HTTP");
      if (!res.headersSent) {
        sendJson(res, 500, { erro: "erro_interno" });
      } else {
        res.end();
      }
    }
  })();
});

server.timeout = 30_000;

// ESP-10 (2026-12-28): drenagem de conexões em SIGTERM e SIGINT.
instalarEncerramentoGracioso({ servidor: server });

server.listen(PORT, HOST, () => {
  console.error(
    `[lgpd-mcp] HTTP em http://${HOST}:${String(PORT)}/mcp — playground em http://${HOST}:${String(PORT)}/`,
  );
});
