import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";

const PORT = 3198;
const BASE = `http://127.0.0.1:${String(PORT)}`;

/**
 * Teste de integração do transporte HTTP: sobe o servidor compilado
 * (`dist/http-server.js`) como processo-filho e bate nas rotas reais —
 * playground, ponte /api/*, /health, /mcp, CORS, payload e rate limit.
 */
describe("transporte HTTP (servidor real)", () => {
  let proc: ChildProcess;

  beforeAll(async () => {
    proc = spawn(
      "node",
      ["dist/http-server.js"],
      {
        cwd: process.cwd(),
        env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" },
        stdio: "ignore",
      },
    );
    const limite = Date.now() + 15_000;
    for (;;) {
      try {
        const res = await fetch(`${BASE}/health`);
        if (res.ok) break;
      } catch {
        // servidor ainda subindo
      }
      if (Date.now() > limite) {
        throw new Error("servidor HTTP não subiu a tempo");
      }
      await new Promise((r) => setTimeout(r, 200));
    }
  }, 20_000);

  afterAll(() => {
    proc.kill("SIGTERM");
  });

  it("/health responde ok com nome e versão", async () => {
    const res = await fetch(`${BASE}/health`);
    expect(res.status).toBe(200);
    const json = (await res.json()) as Record<string, unknown>;
    expect(json.ok).toBe(true);
    expect(json.name).toBe("lgpd-mcp");
    expect(json.version).toBe("1.0.0");
  });

  it("/ serve o playground com os headers de segurança (A7)", async () => {
    const res = await fetch(`${BASE}/`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/text\/html/);
    const csp = res.headers.get("content-security-policy") ?? "";
    expect(csp).toMatch(/default-src 'self'/);
    expect(csp).not.toMatch(/unsafe-inline/);
    expect(csp).not.toMatch(/unsafe-eval/);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("referrer-policy")).toBe("no-referrer");
    expect(res.headers.get("permissions-policy")).toMatch(/camera=\(\)/);
    const html = await res.text();
    expect(html).toMatch(/LGPD para/);
    expect(html).toMatch(/confirme com um advogado/i);
    expect(html).toMatch(/R\$ 50 milhões/);
    expect(html).not.toMatch(/<script>/i);
  });

  it("/playground.js e /playground.css são servidos sem inline", async () => {
    const js = await fetch(`${BASE}/playground.js`);
    expect(js.status).toBe(200);
    expect(js.headers.get("content-type")).toMatch(/javascript/);
    const css = await fetch(`${BASE}/playground.css`);
    expect(css.status).toBe(200);
    expect(css.headers.get("content-type")).toMatch(/css/);
    const cssTexto = await css.text();
    expect(cssTexto).toMatch(/#831843/);
    expect(cssTexto).toMatch(/#D97706/);
    expect(cssTexto).toMatch(/#FFF7ED/);
  });

  it("/api/tools lista as 6 tools com JSON Schema de entrada", async () => {
    const res = await fetch(`${BASE}/api/tools`);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      tools: { name: string; inputSchema: Record<string, unknown> }[];
    };
    expect(json.tools.map((t) => t.name).sort()).toEqual([
      "bases_legais",
      "consulta_artigo",
      "consulta_prazos",
      "direitos_do_titular",
      "linha_do_tempo_lgpd",
      "sancoes_e_valores",
    ]);
    const artigo = json.tools.find((t) => t.name === "consulta_artigo");
    const props = artigo?.inputSchema.properties as
      | Record<string, unknown>
      | undefined;
    expect(props).toHaveProperty("numero");
    expect(props).toHaveProperty("tema");
  });

  it("/api/call executa a tool e devolve fonte e data", async () => {
    const res = await fetch(`${BASE}/api/call`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tool: "consulta_prazos",
        arguments: { id: "incidente-anpd-3-dias-uteis" },
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      isError: boolean;
      result: Record<string, unknown>;
    };
    expect(json.isError).toBe(false);
    const prazos = json.result.prazos as Record<string, unknown>[];
    expect(prazos[0]?.prazo).toBe("3 dias úteis");
    expect(json.result.dados_versao).toBe("1.0.0");
    expect(String(json.result.aviso)).toMatch(/não consultoria jurídica/i);
  });

  it("/api/call rejeita tool desconhecida e argumentos inválidos", async () => {
    const r1 = await fetch(`${BASE}/api/call`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tool: "nao_existe", arguments: {} }),
    });
    expect(r1.status).toBe(400);
    const r2 = await fetch(`${BASE}/api/call`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tool: "linha_do_tempo_lgpd",
        arguments: { ano: 2017 },
      }),
    });
    expect(r2.status).toBe(400);
    const r3 = await fetch(`${BASE}/api/call`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{json invalido",
    });
    expect(r3.status).toBe(400);
  });

  it("origem não-local é barrada com 403 (M5)", async () => {
    const res = await fetch(`${BASE}/api/tools`, {
      headers: { Origin: "https://site-malicioso.example" },
    });
    expect(res.status).toBe(403);
  });

  it("rota desconhecida é 404 com erro genérico", async () => {
    const res = await fetch(`${BASE}/nao-existe`);
    expect(res.status).toBe(404);
    const json = (await res.json()) as Record<string, unknown>;
    expect(json.erro).toBe("rota_nao_encontrada");
  });

  it("/mcp aceita initialize via Streamable HTTP", async () => {
    const res = await fetch(`${BASE}/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "teste-http", version: "1.0.0" },
        },
      }),
    });
    expect(res.status).toBe(200);
    const texto = await res.text();
    expect(texto).toMatch(/lgpd-mcp/);
  });

  it("payload acima de 1 MB é barrado com 413 (A20)", async () => {
    const res = await fetch(`${BASE}/api/call`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tool: "linha_do_tempo_lgpd",
        arguments: { tema: "x".repeat(2 * 1024 * 1024) },
      }),
    });
    expect(res.status).toBe(413);
  });

  it("rate limit por IP: a 121ª chamada à mesma tool é 429 (M2)", async () => {
    let ultimo = 200;
    for (let i = 0; i < 121; i++) {
      const res = await fetch(`${BASE}/api/call`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tool: "direitos_do_titular",
          arguments: {},
        }),
      });
      ultimo = res.status;
    }
    expect(ultimo).toBe(429);
  }, 60_000);
});
