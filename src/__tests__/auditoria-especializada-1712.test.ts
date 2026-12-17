// Regressão AUD-04 (auditoria especializada 17/12/2026): axe serious
// aria-prohibited-attr no #trilho-tempo e scrollable-region-focusable
// nos <pre> do playground.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("public/playground.html", "utf8");

describe("auditoria especializada 17/12 — playground acessível", () => {
  it("#trilho-tempo tem role válido para o aria-label", () => {
    expect(html).toMatch(/id="trilho-tempo"[^>]*role="group"/);
  });

  it("todo <pre> rolável é focável por teclado", () => {
    const pres = html.match(/<pre[^>]*>/g) ?? [];
    expect(pres.length).toBeGreaterThan(0);
    for (const pre of pres) expect(pre).toContain('tabindex="0"');
  });
});
