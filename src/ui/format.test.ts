import { expect, it } from 'vitest';
import { formatStored, formatValue } from './format';

it('formata somente a apresentação em pt-BR', () => {
  expect(formatValue(0.031415926535897934, 4)).toBe('0,0314');
  expect(formatValue(62.83185307179586, 2)).toBe('62,83');
  expect(formatStored(0.031415926535897934)).toBe('0,031415926535897934');
});
it('não apresenta zero para valores positivos menores que a resolução', () => {
  expect(formatValue(1e-10, 4)).toBe('< 0,0001');
  expect(formatValue(0.00006, 4)).toBe('0,0001');
  expect(formatValue(0, 4)).toBe('0,0000');
});
it.each([-1, 9, 2.5, NaN])('rejeita precisão %s', decimals => {
  expect(() => formatValue(1, decimals)).toThrow();
});
