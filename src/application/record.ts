import type { CalculationRecord } from './individual';

export interface SavedRecord extends CalculationRecord {
  readonly id: string;
  readonly savedAt: string;
}

const DATABASE = 'dendrocalc';
const STORE = 'records';
const VERSION = 1;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);
    request.onerror = () => reject(request.error ?? new Error('Não foi possível abrir o histórico local.'));
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
  });
}
function id(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function transaction<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDatabase().then(db => new Promise((resolve, reject) => {
    const request = action(db.transaction(STORE, mode).objectStore(STORE));
    request.onerror = () => reject(request.error ?? new Error('Operação no histórico não concluída.'));
    request.onsuccess = () => { db.close(); resolve(request.result); };
  }));
}
export function saveRecord(record: CalculationRecord): Promise<SavedRecord> {
  const saved: SavedRecord = { ...record, id: id(), savedAt: new Date().toISOString() };
  return transaction('readwrite', store => store.add(saved)).then(() => saved);
}
export function listRecords(): Promise<SavedRecord[]> {
  return transaction('readonly', store => store.getAll()).then(records => records.sort((a, b) => b.savedAt.localeCompare(a.savedAt)));
}
export function deleteRecord(recordId: string): Promise<void> {
  return transaction('readwrite', store => store.delete(recordId)).then(() => undefined);
}
export interface BackupFile { readonly format: 'dendrocalc-backup'; readonly version: 1; readonly exportedAt: string; readonly records: readonly SavedRecord[]; }
export function createBackup(records: readonly SavedRecord[]): BackupFile {
  return { format: 'dendrocalc-backup', version: 1, exportedAt: new Date().toISOString(), records };
}
export async function importBackup(data: unknown): Promise<{ imported: number; records: SavedRecord[] }> {
  if (!data || typeof data !== 'object') throw new Error('Arquivo de cópia inválido.');
  const backup = data as Partial<BackupFile>;
  if (backup.format !== 'dendrocalc-backup' || backup.version !== 1 || !Array.isArray(backup.records)) throw new Error('Este arquivo não é uma cópia válida do DendroCalc.');
  const valid = backup.records.filter(record => record && typeof record === 'object' && typeof record.id === 'string' && typeof record.savedAt === 'string' && record.schemaVersion === 1 && 'result' in record) as SavedRecord[];
  await Promise.all(valid.map(record => transaction('readwrite', store => store.put(record))));
  return { imported: valid.length, records: await listRecords() };
}
export function downloadText(filename: string, content: string, type = 'application/json'): void {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob); const link = document.createElement('a');
  link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
