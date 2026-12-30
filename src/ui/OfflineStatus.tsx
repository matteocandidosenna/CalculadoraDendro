import { useEffect, useState } from 'react';

export function OfflineStatus() {
  const [message, setMessage] = useState('Preparando disponibilidade offline…');
  useEffect(() => {
    let alive = true;
    const show = (text: string) => { if (alive) setMessage(text); };
    if (!import.meta.env.PROD) {
      show('Modo de desenvolvimento · teste o offline na versão de produção.');
      return;
    }
    if (!('serviceWorker' in navigator)) {
      show('Este navegador não oferece o preparo offline. Use Chrome ou Edge atualizado.');
      return;
    }
    const watch = (registration: ServiceWorkerRegistration) => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'redundant') {
          show(registration.active
            ? 'Atualização incompleta. A versão offline anterior foi preservada.'
            : 'Preparo offline incompleto. Reconecte e reabra o aplicativo.');
        }
        if (worker.state === 'installed' && registration.waiting) {
          show('Atualização pronta. Feche todas as janelas do DendroCalc e abra novamente.');
        }
      });
    };
    void navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
      watch(registration);
      registration.addEventListener('updatefound', () => watch(registration));
      if (registration.waiting) show('Atualização pronta. Feche todas as janelas do DendroCalc e abra novamente.');
      return navigator.serviceWorker.ready.then(() => {
        if (!registration.waiting) show('Disponível offline neste dispositivo');
      });
    }).catch(() => {
      show(navigator.serviceWorker.controller
        ? 'Versão offline ativa. Não foi possível verificar atualizações.'
        : 'Preparo offline indisponível. Confira a conexão e reabra o aplicativo.');
    });
    return () => { alive = false; };
  }, []);
  return <p role="status">{message}</p>;
}
