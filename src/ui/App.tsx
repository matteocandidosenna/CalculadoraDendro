import { useEffect, useRef, useState, type FormEvent } from 'react';
import { convertInputUnit, submitIndividual, type CalculationRecord } from '../application/individual';
import { createBackup, deleteRecord, importBackup, listRecords, saveRecord, type SavedRecord } from '../application/record';
import { exportBackup, exportExcel, exportPdf } from '../application/export';
import type { LengthUnit, MeasureKind } from '../domain/individual';
import { formatStored, formatValue } from './format';
import { OfflineStatus } from './OfflineStatus';
import styles from './App.module.css';

export function App() {
  const [kind, setKind] = useState<MeasureKind>('dap');
  const [unit, setUnit] = useState<LengthUnit>('cm');
  const [text, setText] = useState('');
  const [record, setRecord] = useState<CalculationRecord | null>(null);
  const [error, setError] = useState('');
  const [lengthDecimals, setLengthDecimals] = useState(2);
  const [areaDecimals, setAreaDecimals] = useState(4);
  const [history, setHistory] = useState<SavedRecord[]>([]);
  const [storageMessage, setStorageMessage] = useState('');
  const backupInput = useRef<HTMLInputElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { void listRecords().then(setHistory).catch(() => setStorageMessage('Histórico local indisponível neste navegador.')); }, []);
  const invalidate = () => { setRecord(null); setError(''); };
  function changeUnit(next: LengthUnit) {
    const converted = convertInputUnit(text, unit, next);
    invalidate();
    if (!converted.ok) { setError(converted.error + ' Corrija a medida antes de trocar a unidade.'); return; }
    setText(converted.value);
    setUnit(next);
    setLengthDecimals(next === 'cm' ? 2 : 4);
  }
  function calculate(event: FormEvent) {
    event.preventDefault();
    const outcome = submitIndividual(text, kind, unit);
    if (!outcome.ok) {
      setRecord(null); setError(outcome.error); input.current?.focus(); return;
    }
    setError(''); setRecord(outcome.value);
  }
  async function saveCurrent() {
    if (!record) return;
    try { const saved = await saveRecord(record); setHistory(current => [saved, ...current]); setStorageMessage('Cálculo salvo no histórico local.'); }
    catch { setStorageMessage('Não foi possível salvar. Exporte uma cópia dos dados em uso.'); }
  }
  async function removeSaved(saved: SavedRecord) {
    if (!window.confirm('Excluir este cálculo do histórico local?')) return;
    try { await deleteRecord(saved.id); setHistory(current => current.filter(item => item.id !== saved.id)); setStorageMessage('Cálculo excluído.'); }
    catch { setStorageMessage('Não foi possível excluir este cálculo.'); }
  }
  function openSaved(saved: SavedRecord) { setText(saved.originalText); setKind(saved.result.input.kind); setUnit(saved.result.input.unit); setRecord(saved); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  async function handleImport(file: File | undefined) {
    if (!file) return;
    try { const result = await importBackup(JSON.parse(await file.text())); setHistory(result.records); setStorageMessage(`${result.imported} cálculo(s) importado(s).`); }
    catch { setStorageMessage('Não foi possível importar esta cópia. Nenhum registro foi alterado.'); }
    if (backupInput.current) backupInput.current.value = '';
  }
  const result = record?.result;
  const displayLength = (metres: number) => formatValue(unit === 'cm' ? metres * 100 : metres, lengthDecimals);
  return <div className={styles.shell}>
    <header className={styles.header}>
      <a className={styles.brand} href="./" aria-label="DendroCalc, início">
        <img src="./icon.svg" alt="" width="36" height="36" /> DendroCalc
      </a>
      <span className={styles.tag}>Dendrometria</span>
    </header>
    <main>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>CÁLCULO INDIVIDUAL</p>
        <h1>CAP, DAP e área basal</h1>
        <p>Informe uma medida à altura do peito para obter a conversão e a área da seção transversal.</p>
      </div>
      <div className={styles.layout}>
        <section className={styles.card} aria-labelledby="measure-title">
          <h2 id="measure-title">Medida da árvore</h2>
          <form onSubmit={calculate} noValidate>
            <fieldset>
              <legend>Qual medida você tem?</legend>
              <div className={styles.radios}>
                <label><input type="radio" name="kind" checked={kind === 'dap'} onChange={() => { invalidate(); setKind('dap'); }} /> DAP · diâmetro</label>
                <label><input type="radio" name="kind" checked={kind === 'cap'} onChange={() => { invalidate(); setKind('cap'); }} /> CAP · circunferência</label>
              </div>
            </fieldset>
            <div className={styles.inputs}>
              <div>
                <label htmlFor="measurement">Valor de {kind.toUpperCase()}</label>
                <input id="measurement" ref={input} type="text" inputMode="decimal" autoComplete="off"
                  value={text} placeholder="Ex. 20" aria-invalid={!!error}
                  aria-describedby={error ? 'number-help measurement-error' : 'number-help'}
                  onChange={event => { invalidate(); setText(event.target.value); }} />
              </div>
              <div>
                <label htmlFor="unit">Unidade</label>
                <select id="unit" value={unit} onChange={event => changeUnit(event.target.value as LengthUnit)}>
                  <option value="cm">cm</option><option value="m">m</option>
                </select>
              </div>
            </div>
            <p className={styles.hint} id="number-help">Use vírgula ou ponto decimal, sem milhares. Por exemplo, 1.234 significa 1,234. Ao trocar a unidade, o valor é convertido.</p>
            {error && <p id="measurement-error" className={styles.error} role="alert">{error}</p>}
            <div className={styles.actions}>
              <button type="submit">Calcular</button>
              <button type="button" className={styles.secondary} disabled={!record} onClick={() => void saveCurrent()}>Salvar no histórico</button>
              <button type="button" className={styles.secondary} onClick={() => { invalidate(); setText(''); input.current?.focus(); }}>Limpar</button>
            </div>
          </form>
          <p className={styles.note}>Referência convencional de medição a 1,30 m do solo. Siga seu protocolo para situações especiais.</p>
        </section>
        <section className={styles.card} aria-labelledby="result-title">
          <h2 id="result-title">Resultado</h2>
          <div aria-live="polite" aria-atomic="true">
            {result ? <dl className={styles.results}>
              <div><dt>DAP</dt><dd data-testid="dap-result">{displayLength(result.dapM)} <small>{unit}</small></dd></div>
              <div><dt>CAP</dt><dd data-testid="cap-result">{displayLength(result.capM)} <small>{unit}</small></dd></div>
              <div className={styles.area}><dt>Área basal individual</dt><dd data-testid="area-result">{formatValue(result.basalAreaM2, areaDecimals)} <small>m²</small></dd></div>
            </dl> : <p className={styles.empty}>Preencha a medida e selecione Calcular. Os resultados e as etapas aparecerão aqui.</p>}
          </div>
          <details className={styles.preferences}>
            <summary>Casas decimais da apresentação</summary>
            <div className={styles.inputs}>
              <div><label htmlFor="length-decimals">CAP e DAP</label>
                <select id="length-decimals" value={lengthDecimals} onChange={event => setLengthDecimals(Number(event.target.value))}>
                  {Array.from({ length: 9 }, (_, n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div><label htmlFor="area-decimals">Área basal</label>
                <select id="area-decimals" value={areaDecimals} onChange={event => setAreaDecimals(Number(event.target.value))}>
                  {Array.from({ length: 9 }, (_, n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <p className={styles.hint}>O arredondamento altera apenas a apresentação. Valores positivos muito pequenos aparecem com o sinal &lt;.</p>
          </details>
        </section>
      </div>
      {record && result && <section className={styles.memory} aria-labelledby="memory-title">
        <h2 id="memory-title">Memória de cálculo</h2>
        <p>Entrada informada <strong>{record.originalText} {result.input.unit}</strong> ({result.input.kind.toUpperCase()}).</p>
        <p className={styles.hint}>Valores numéricos internos, sem aplicar o ajuste de casas da apresentação. A representação computacional é finita.</p>
        <ol className={styles.steps}>
          {result.steps.map(step => <li key={step.label}>
            <details>
              <summary>{step.label}</summary>
              <p className={styles.formula}>{step.formula}</p>
              <p>Substituição numérica — {step.substitution.replaceAll('.', ',')}</p>
              <p>{step.operands.map(operand => operand.symbol + ' = ' + formatStored(operand.value) + ' ' + operand.unit).join(' · ')}</p>
              <p>Resultado da etapa ≈ <strong>{formatStored(step.result)} {step.unit}</strong></p>
            </details>
          </li>)}
        </ol>
        <details open>
          <summary>Hipóteses e referência técnica</summary>
          <ul>{result.assumptions.map(assumption => <li key={assumption}>{assumption}</li>)}</ul>
          <p>Área basal individual (g), diâmetro à altura do peito (DAP) e circunferência à altura do peito (CAP).</p>
          <p>{result.source.authors}. <cite>{result.source.title}</cite>. {result.source.edition} {result.source.location}.</p>
          <a href={result.source.url} target="_blank" rel="noreferrer">Consultar publicação completa (requer internet)</a>
          <p className={styles.hint}>Método de seção circular · versão {result.version}. Fórmulas e memória disponíveis offline após o preparo.</p>
        </details>
      </section>}
      <section className={styles.memory} aria-labelledby="history-title">
        <div className={styles.historyHeader}><div><h2 id="history-title">Histórico local</h2><p className={styles.hint}>Os registros ficam neste navegador e não são enviados para um servidor.</p></div>
          <div className={styles.historyActions}><button type="button" className={styles.secondary} onClick={() => backupInput.current?.click()}>Importar cópia</button><button type="button" className={styles.secondary} disabled={!history.length} onClick={() => exportBackup(history, createBackup)}>Exportar histórico</button><input ref={backupInput} hidden type="file" accept="application/json,.json" onChange={event => void handleImport(event.target.files?.[0])} /></div></div>
        {storageMessage && <p className={styles.success} role="status">{storageMessage}</p>}
        {history.length ? <div className={styles.historyList}>{history.map(saved => <article key={saved.id} className={styles.historyItem}><div><strong>{saved.result.input.kind.toUpperCase()} · {saved.originalText} {saved.result.input.unit}</strong><span>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(saved.savedAt))} · Área basal {formatValue(saved.result.basalAreaM2, 4)} m²</span></div><div className={styles.historyActions}><button type="button" className={styles.secondary} onClick={() => openSaved(saved)}>Abrir</button><button type="button" className={styles.secondary} onClick={() => exportPdf(saved)}>PDF</button><button type="button" className={styles.secondary} onClick={() => exportExcel(saved)}>Excel</button><button type="button" className={styles.danger} onClick={() => void removeSaved(saved)}>Excluir</button></div></article>)}</div> : <p className={styles.empty}>Nenhum cálculo salvo ainda.</p>}
      </section>
    </main>
    <footer className={styles.footer}>
      <OfflineStatus />
      <p>Histórico e exportação funcionam localmente, sem conta ou servidor.</p>
    </footer>
  </div>;
}
