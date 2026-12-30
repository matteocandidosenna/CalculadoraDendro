import { describe, expect, it } from 'vitest';
import { parseMeasurement, convertInputUnit, submitIndividual } from './individual';

describe('entrada e coordenação', () => {
  it.each(['12,5', '12.5', ' 12,5 '])('aceita %s', text => {
    expect(parseMeasurement(text)).toEqual({ ok: true, value: 12.5 });
  });
  it('interpreta ponto como decimal, sem milhares', () => {
    expect(parseMeasurement('1.234')).toEqual({ ok: true, value: 1.234 });
  });
  it.each(['', ' ', '0', '-2', 'NaN', 'Infinity', '1e3', '20cm', '12,', ',5', '1 234', '1.234,56', '12.5.2', '9'.repeat(310)])('rejeita texto inteiro inválido %s', text => {
    expect(parseMeasurement(text).ok).toBe(false);
  });
  it('preserva a entrada original junto ao resultado e versão', () => {
    const record = submitIndividual(' 20,000 ', 'dap', 'cm');
    expect(record.ok).toBe(true);
    if (record.ok) {
      expect(record.value.originalText).toBe(' 20,000 ');
      expect(record.value.schemaVersion).toBe(1);
      expect(record.value.result.input.value).toBe(20);
    }
  });
  it.each([
    ['20', '0,2'], ['12,34567890123456789', '0,1234567890123456789'],
    ['0,0001', '0,000001'], ['1000', '10'],
  ])('converte %s cm exatamente em texto e retorna à medida original', (cm, m) => {
    expect(convertInputUnit(cm, 'cm', 'm')).toEqual({ ok: true, value: m });
    expect(convertInputUnit(m, 'm', 'cm')).toEqual({ ok: true, value: cm });
  });
  it('preserva vazio e não converte entrada inválida', () => {
    expect(convertInputUnit('', 'cm', 'm')).toEqual({ ok: true, value: '' });
    expect(convertInputUnit('20cm', 'cm', 'm').ok).toBe(false);
    expect(submitIndividual('20cm', 'dap', 'cm').ok).toBe(false);
  });
});
