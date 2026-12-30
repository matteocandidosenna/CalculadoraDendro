import { describe, expect, it } from 'vitest';
import { calculateIndividual, type LengthUnit, type MeasureKind, type Measurement } from './individual';

const expectedArea = 0.031415926535897932384626433832795;
const expectedCAP = 0.62831853071795864769252867665590;
function result(value = 20, unit: LengthUnit = 'cm', kind: MeasureKind = 'dap') {
  const output = calculateIndividual({ value, unit, kind });
  if (!output.ok) throw new Error(output.error);
  return output.value;
}
function near(a: number, b: number, absolute: number) {
  expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.max(absolute, 1e-12 * Math.abs(b)));
}
describe('seção circular — casos de referência independentes', () => {
  it('calcula DAP de 20 cm, CAP e área em metros sem arredondar', () => {
    const value = result();
    near(value.dapM, 0.2, 1e-12);
    near(value.capM, expectedCAP, 1e-12);
    near(value.basalAreaM2, expectedArea, 1e-14);
    expect(value.steps).toHaveLength(3);
    expect(value.steps[2]?.result).toBe(value.basalAreaM2);
  });
  it('produz a mesma área para CAP equivalente e para DAP em metros', () => {
    near(result(expectedCAP, 'm', 'cap').basalAreaM2, expectedArea, 1e-14);
    expect(result(0.2, 'm').basalAreaM2).toBe(result().basalAreaM2);
  });
  it.each([0.001, 1, 20, 103.123456789, 1000])('preserva conversão inversa de %s cm', value => {
    const forward = result(value);
    near(result(forward.capM, 'm', 'cap').dapM, value / 100, 1e-12);
  });
  it('mantém positividade e erro relativo em áreas minúsculas', () => {
    const small = result(1e-100, 'm');
    const reference = 7.8539816339744830961566084581988e-201;
    expect(small.basalAreaM2).toBeGreaterThan(0);
    expect(Math.abs(small.basalAreaM2 / reference - 1)).toBeLessThan(1e-12);
  });
  it.each([0, -1, NaN, Infinity, -Infinity, Number.MIN_VALUE, Number.MAX_VALUE])('rejeita valor %s', value => {
    expect(calculateIndividual({ value, unit: 'm', kind: 'dap' }).ok).toBe(false);
  });
  it('valida tipo de medida e unidade em tempo de execução', () => {
    expect(calculateIndividual({ value: 20, unit: 'mm', kind: 'dap' } as unknown as Measurement).ok).toBe(false);
    expect(calculateIndividual({ value: 20, unit: 'cm', kind: 'altura' } as unknown as Measurement).ok).toBe(false);
  });
  it('é determinístico e não altera nem retém a entrada mutável', () => {
    const input: Measurement = { value: 20, kind: 'dap', unit: 'cm' };
    const first = calculateIndividual(input);
    expect(calculateIndividual(input)).toEqual(first);
    expect(input).toEqual({ value: 20, kind: 'dap', unit: 'cm' });
    expect(first.ok && first.value.input).not.toBe(input);
  });
});
