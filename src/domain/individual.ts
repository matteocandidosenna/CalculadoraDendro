export type LengthUnit = 'cm' | 'm';
export type MeasureKind = 'dap' | 'cap';
export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };
export interface Measurement {
  readonly kind: MeasureKind;
  readonly value: number;
  readonly unit: LengthUnit;
}
export interface CalculationStep {
  readonly label: string;
  readonly formula: string;
  readonly substitution: string;
  readonly operands: readonly { symbol: string; value: number; unit: string }[];
  readonly result: number;
  readonly unit: string;
}
export interface IndividualResult {
  readonly method: 'circular-section';
  readonly version: '1.0.0';
  readonly input: Measurement;
  readonly dapM: number;
  readonly capM: number;
  readonly basalAreaM2: number;
  readonly steps: readonly CalculationStep[];
  readonly assumptions: readonly string[];
  readonly source: typeof SOURCE;
}
export const SOURCE = {
  authors: 'José Antônio Aleixo da Silva e Francisco de Paula Neto',
  title: 'Princípios básicos de dendrometria',
  edition: 'UFRPE, 1979. Versão digital atualizada por José Imaña-Encinas e Otacílio Antunes Santana.',
  location: 'Páginas 22–24 do arquivo digital',
  url: 'https://files.cercomp.ufg.br/weby/up/284/o/Livro_Dendrometria__Aleixo.pdf#page=22',
} as const;

const fail = (error: string): Outcome<never> => ({ ok: false, error });

/** Independent of UI, storage, time and network. All geometry uses metres. */
export function calculateIndividual(input: Measurement): Outcome<IndividualResult> {
  if (input.kind !== 'dap' && input.kind !== 'cap') return fail('Escolha CAP ou DAP.');
  if (input.unit !== 'cm' && input.unit !== 'm') return fail('Escolha a unidade cm ou m.');
  if (!Number.isFinite(input.value) || input.value <= 0) {
    return fail('Informe uma medida finita maior que zero.');
  }
  const normalized = input.unit === 'cm' ? input.value / 100 : input.value;
  const dapM = input.kind === 'dap' ? normalized : normalized / Math.PI;
  const capM = input.kind === 'cap' ? normalized : normalized * Math.PI;
  const basalAreaM2 = (Math.PI / 4) * dapM * dapM;
  if (![normalized, dapM, capM, basalAreaM2].every(v => Number.isFinite(v) && v > 0)) {
    return fail('A medida excede a faixa numérica suportada. Confira o valor e a unidade.');
  }
  const symbol = input.kind.toUpperCase();
  const steps: CalculationStep[] = [{
    label: 'Normalização da medida',
    formula: input.unit === 'cm' ? symbol + ' em m = valor em cm / 100' : symbol + ' em m = valor informado',
    substitution: input.unit === 'cm' ? String(input.value) + ' / 100' : String(input.value),
    operands: [{ symbol, value: input.value, unit: input.unit }],
    result: normalized,
    unit: 'm',
  }, {
    label: input.kind === 'dap' ? 'Conversão para CAP' : 'Conversão para DAP',
    formula: input.kind === 'dap' ? 'CAP = π × DAP' : 'DAP = CAP / π',
    substitution: input.kind === 'dap' ? 'π × ' + normalized : normalized + ' / π',
    operands: [{ symbol, value: normalized, unit: 'm' }, { symbol: 'π', value: Math.PI, unit: '' }],
    result: input.kind === 'dap' ? capM : dapM,
    unit: 'm',
  }, {
    label: 'Área basal individual',
    formula: 'g = π × DAP² / 4',
    substitution: 'π × (' + dapM + ')² / 4',
    operands: [{ symbol: 'DAP', value: dapM, unit: 'm' }, { symbol: 'π', value: Math.PI, unit: '' }],
    result: basalAreaM2,
    unit: 'm²',
  }];
  return { ok: true, value: {
    method: 'circular-section', version: '1.0.0', input: { ...input },
    dapM, capM, basalAreaM2, steps,
    assumptions: [
      'Seção transversal aproximada por um círculo.',
      'CAP e DAP referem-se à mesma posição de medição, convencionalmente a 1,30 m do solo.',
      'Situações especiais de medição seguem o protocolo de campo adotado.',
    ],
    source: SOURCE,
  } };
}
