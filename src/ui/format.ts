export function formatValue(value: number, decimals: number): string {
  if (!Number.isFinite(value) || !Number.isInteger(decimals) || decimals < 0 || decimals > 8) {
    throw new RangeError('Valor ou precisão inválidos.');
  }
  const formatter = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false,
  });
  if (value > 0 && value < 0.5 * 10 ** -decimals) {
    return '< ' + formatter.format(10 ** -decimals);
  }
  return formatter.format(value);
}

/** Show the stored floating-point value, without applying the display preference. */
export function formatStored(value: number): string {
  return String(value).replace('.', ',');
}
