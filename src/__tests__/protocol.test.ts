import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { createServer } from "../server.js";
import { resetRateLimits } from "../rate-limit.js";
import { resultJson } from "./helpers.js";

/**
 * Teste de protocolo: cliente e servidor MCP reais conversando pelo
 * transporte em memória do SDK v2 — o mesmo caminho que o Inspector
 * e os clientes MCP percorrem (tools/list + tools/call).
 */
describe("protocolo MCP (cliente ↔ servidor, em memória)", () => {
  let client: Client;
  let server: ReturnType<typeof createServer>;

  beforeEach(async () => {
    resetRateLimits();
    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    server = createServer();
    await server.connect(serverTransport);
    client = new Client(
      { name: "lgpd-mcp-test-client", version: "1.0.0" },
      { capabilities: {} },
    );
    await client.connect(clientTransport);
  });

  afterEach(async () => {
    await client.close();
    await server.close();
  });

  it("tools/list mostra as 6 tools, todas somente leitura", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "bases_legais",
      "consulta_artigo",
      "consulta_prazos",
      "direitos_do_titular",
      "linha_do_tempo_lgpd",
      "sancoes_e_valores",
    ]);
    for (const tool of tools) {
      expect(tool.annotations?.readOnlyHint).toBe(true);
      expect(tool.annotations?.destructiveHint).toBe(false);
      expect(tool.description).toBeTruthy();
    }
  });

  it("cada tool responde com fonte e data", async () => {
    const chamadas: [string, Record<string, unknown>][] = [
      ["consulta_artigo", { numero: "18" }],
      ["consulta_prazos", { tipo: "incidente" }],
      ["direitos_do_titular", {}],
      ["sancoes_e_valores", {}],
      ["bases_legais", { tipo: "comuns" }],
      ["linha_do_tempo_lgpd", { ano: 2026 }],
    ];
    for (const [name, args] of chamadas) {
      const result = await client.callTool({ name, arguments: args });
      expect(result.isError).toBeFalsy();
      const json = resultJson(result);
      expect(json.dados_versao).toBe("1.0.0");
      expect(json.atualizado_em).toBe("2026-12-07");
      expect(String(json.aviso)).toMatch(/não consultoria jurídica/i);
      expect(json.fonte).toBeTruthy();
    }
  });

  it("structuredContent do art. 52 bate com o outputSchema", async () => {
    const result = await client.callTool({
      name: "consulta_artigo",
      arguments: { numero: "52" },
    });
    expect(result.isError).toBeFalsy();
    const structured = result.structuredContent as
      | Record<string, unknown>
      | undefined;
    expect(structured).toBeDefined();
    const artigos = structured?.artigos as Record<string, unknown>[];
    expect(artigos[0]?.numero).toBe("52");
    expect(String(artigos[0]?.resumo)).toMatch(/R\$ 50 milhões/);
  });

  it("artigo não catalogado vira erro estruturado, não exceção", async () => {
    const result = await client.callTool({
      name: "consulta_artigo",
      arguments: { numero: "99" },
    });
    expect(result.isError).toBe(true);
    expect(resultJson(result).erro).toBe("artigo_nao_catalogado");
  });

  it("argumento inválido (ano 2017 na linha do tempo) é rejeitado pelo SDK", async () => {
    const result = await client.callTool({
      name: "linha_do_tempo_lgpd",
      arguments: { ano: 2017 },
    });
    expect(result.isError).toBe(true);
  });

  it("tool desconhecida é rejeitada pelo protocolo", async () => {
    await expect(
      client.callTool({
        name: "calcula_multa_da_empresa",
        arguments: {},
      }),
    ).rejects.toThrow(/not found/i);
  });
});
