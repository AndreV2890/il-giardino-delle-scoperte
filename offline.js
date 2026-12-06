'use strict';

document.getElementById('version').textContent = 'Versione ' + globalThis.GARDEN_VERSION;

if ('serviceWorker' in navigator) {
  const status = document.getElementById('offline-status');
  const update = document.getElementById('update');
  let updating = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updating) location.reload();
  });

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
    function showUpdate() {
      update.hidden = !registration.waiting || !navigator.serviceWorker.controller;
    }
    function checkUpdate() {
      registration.update().catch(() => {});
    }
    function watchInstall(worker) {
      worker?.addEventListener('statechange', showUpdate);
    }

    update.onclick = () => {
      if (!registration.waiting) return;
      updating = true;
      registration.waiting.postMessage('ACTIVATE_UPDATE');
    };
    showUpdate();
    watchInstall(registration.installing);
    registration.addEventListener('updatefound', () => watchInstall(registration.installing));
    window.addEventListener('online', checkUpdate);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkUpdate();
    });
    navigator.serviceWorker.ready.then(() => {
      status.textContent = 'Pronto offline';
    });
  }).catch(() => {
    status.textContent = 'Offline non disponibile';
  });
}
