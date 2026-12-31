import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import type { SavedRecord } from './record';
import { downloadText } from './record';
import { formatStored } from '../ui/format';

function safeDate(savedAt: string): string { return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(savedAt)); }
function filename(record: SavedRecord, extension: string): string { return `dendrocalc-${record.id.slice(0, 8)}.${extension}`; }
export function exportBackup(records: readonly SavedRecord[], create: (records: readonly SavedRecord[]) => unknown): void {
  downloadText(`dendrocalc-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(create(records), null, 2));
}
export function exportExcel(record: SavedRecord): void {
  const rows = [
    ['DendroCalc — cálculo individual'], ['Salvo em', safeDate(record.savedAt)], ['Entrada original', `${record.originalText} ${record.result.input.unit}`], ['Tipo', record.result.input.kind.toUpperCase()], [],
    ['Grandeza', 'Valor', 'Unidade'], ['DAP', record.result.dapM, 'm'], ['CAP', record.result.capM, 'm'], ['Área basal individual', record.result.basalAreaM2, 'm²'], [],
    ['Etapa', 'Fórmula', 'Substituição', 'Resultado', 'Unidade'], ...record.result.steps.map(step => [step.label, step.formula, step.substitution, step.result, step.unit]), [],
    ['Hipóteses'], ...record.result.assumptions.map(value => [value]), ['Fonte', record.result.source.authors, record.result.source.title, record.result.source.url],
  ];
  const sheet = XLSX.utils.aoa_to_sheet(rows); sheet['!cols'] = [{ wch: 27 }, { wch: 28 }, { wch: 35 }, { wch: 22 }, { wch: 12 }];
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'Memória de cálculo');
  XLSX.writeFile(book, filename(record, 'xlsx'), { bookType: 'xlsx' });
}
export function exportPdf(record: SavedRecord): void {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }); let y = 18;
  const line = (text: string, size = 10) => { if (y > 278) { pdf.addPage(); y = 18; } pdf.setFontSize(size); pdf.text(text, 15, y); y += size * 0.55 + 3; };
  line('DendroCalc — cálculo individual', 16); line(`Salvo em ${safeDate(record.savedAt)}`); line(`Entrada: ${record.originalText} ${record.result.input.unit} (${record.result.input.kind.toUpperCase()})`); y += 3;
  line(`DAP: ${formatStored(record.result.dapM)} m`); line(`CAP: ${formatStored(record.result.capM)} m`); line(`Área basal individual: ${formatStored(record.result.basalAreaM2)} m²`); y += 3;
  line('Memória de cálculo', 13); for (const step of record.result.steps) { line(step.label, 11); line(step.formula); line(`Substituição: ${step.substitution}`); line(`Resultado: ${formatStored(step.result)} ${step.unit}`); }
  line('Hipóteses', 11); for (const assumption of record.result.assumptions) line(`• ${assumption}`); line(`${record.result.source.authors}. ${record.result.source.title}. ${record.result.source.location}`); line(record.result.source.url, 8);
  pdf.save(filename(record, 'pdf'));
}
