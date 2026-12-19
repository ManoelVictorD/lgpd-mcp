import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Frescor do dado normativo (ESP-06/21): drift normativo vira
// desinformação do agente consumidor — vencido reprova no CI.
describe('frescor do dado normativo', () => {
  it('data/frescor.json dentro da validade declarada', () => {
    const f = JSON.parse(readFileSync(new URL('../../data/frescor.json', import.meta.url), 'utf8')) as { coletado_em: string; validade_dias: number; fonte: string };
    const coletado = new Date(f.coletado_em + 'T00:00:00Z').getTime();
    const vence = coletado + f.validade_dias * 86400000;
    expect(Date.now()).toBeLessThan(vence);
    expect(f.fonte).toContain('13.709');
  });
});
