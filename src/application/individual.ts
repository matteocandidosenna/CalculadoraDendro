import { calculateIndividual, type IndividualResult, type LengthUnit, type MeasureKind, type Outcome } from '../domain/individual';

export function parseMeasurement(text: string): Outcome<number> {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, error: 'Informe a medida antes de calcular.' };
  if (!/^\d+(?:[.,]\d+)?$/.test(trimmed)) {
    return { ok: false, error: 'Use um número positivo com vírgula ou ponto decimal, sem milhares ou unidade no campo.' };
  }
  const value = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(value) || value <= 0) {
    return { ok: false, error: 'Informe uma medida finita maior que zero e dentro da faixa numérica suportada.' };
  }
  return { ok: true, value };
}

export interface CalculationRecord {
  readonly schemaVersion: 1;
  readonly originalText: string;
  readonly result: IndividualResult;
}
export function submitIndividual(text: string, kind: MeasureKind, unit: LengthUnit): Outcome<CalculationRecord> {
  const parsed = parseMeasurement(text);
  if (!parsed.ok) return parsed;
  const result = calculateIndividual({ kind, unit, value: parsed.value });
  if (!result.ok) return result;
  return { ok: true, value: { schemaVersion: 1, originalText: text, result: result.value } };
}

/** Shift the decimal point in the original text, avoiding round-off on unit toggles. */
export function convertInputUnit(text: string, from: LengthUnit, to: LengthUnit): Outcome<string> {
  if (!text.trim() || from === to) return { ok: true, value: text };
  const parsed = parseMeasurement(text);
  if (!parsed.ok) return parsed;
  const [whole = '', fractional = ''] = text.trim().replace(',', '.').split('.');
  let digits = whole + fractional;
  let position = whole.length + (from === 'cm' ? -2 : 2);
  if (position <= 0) {
    digits = '0'.repeat(1 - position) + digits;
    position = 1;
  }
  if (position >= digits.length) digits = digits.padEnd(position + 1, '0');
  const left = digits.slice(0, position).replace(/^0+(?=\d)/, '');
  const right = digits.slice(position).replace(/0+$/, '');
  const converted = right ? left + ',' + right : left;
  const valid = parseMeasurement(converted);
  return valid.ok ? { ok: true, value: converted } : valid;
}
