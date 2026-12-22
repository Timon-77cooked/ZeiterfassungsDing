/* Ersatz für die Claude-Funktionen, wenn die App außerhalb von Claude läuft (GitHub Pages, eigener Server, lokal).
   Aufträge, Zeiten und Lager: localStorage. Hochgeladene Dateien: IndexedDB. Beides liegt nur in diesem Browser. */
(() => {
  if (window.claude?.use) return;

  const PRE = 'zeiterfassung-db:';
  const clone = x => JSON.parse(JSON.stringify(x));
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const merge = (a, b) => {
    const r = { ...a };
    for (const k in b) r[k] = isObj(b[k]) ? merge(isObj(r[k]) ? r[k] : {}, b[k]) : b[k];
    return r;
  };

  /* Datenbank */
  const listeners = new Map();
  const read = path => { try { return JSON.parse(localStorage.getItem(PRE + path)) || {}; } catch { return {}; } };
  const snapshot = path => {
    const all = read(path);
    return { metadata: { fromCache: false, hasPendingWrites: false }, docs: Object.keys(all).map(id => ({ id, exists: true, data: () => all[id] })) };
  };
  const notify = path => { for (const f of listeners.get(path) || []) setTimeout(() => f(snapshot(path))); };
  const write = (path, all) => {
    try { localStorage.setItem(PRE + path, JSON.stringify(all)); }
    catch { throw { code: 'quota_exceeded', message: 'Der Speicher dieses Browsers ist voll oder gesperrt.' }; }
    notify(path);
  };
  /* Änderungen aus einem anderen Tab desselben Browsers übernehmen */
  addEventListener('storage', e => { if (e.key?.startsWith(PRE)) notify(e.key.slice(PRE.length)); });

  const db = {
    collection: path => ({
      doc: id => ({
        async set(data) { const all = read(path); all[id] = clone(data); write(path, all); },
        async update(data) {
          const all = read(path);
          if (!all[id]) throw { code: 'invalid_argument', message: 'Eintrag fehlt.' };
          all[id] = merge(all[id], clone(data)); write(path, all);
        },
        async delete() { const all = read(path); delete all[id]; write(path, all); }
      }),
      get: async () => snapshot(path),
      onSnapshot(next) {
        if (!listeners.has(path)) listeners.set(path, new Set());
        listeners.get(path).add(next);
        setTimeout(() => next(snapshot(path)));
        return () => listeners.get(path).delete(next);
      }
    })
  };

  /* Dateien */
  const urls = new Map();
  window.standaloneUrl = id => {
    return urls.get(id) || '';
  };
  const openStore = () => new Promise((ok, no) => {
    const r = indexedDB.open('zeiterfassung-dateien', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const run = (store, mode, fn) => new Promise((ok, no) => {
    const t = store.transaction('f', mode), q = fn(t.objectStore('f'));
    t.oncomplete = () => ok(q.result);
    t.onerror = t.onabort = () => no(t.error);
  });
  const assets = (async () => {
    try {
      const store = await openStore();
      const [keys, blobs] = await Promise.all([run(store, 'readonly', s => s.getAllKeys()), run(store, 'readonly', s => s.getAll())]);
      keys.forEach((k, i) => urls.set(k, URL.createObjectURL(blobs[i])));
      return {
        async upload(file, { type } = {}) {
          const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
          const blob = new Blob([file], { type: type || file.type });
          try { await run(store, 'readwrite', s => s.put(blob, id)); }
          catch { throw { code: 'quota_or_state', message: 'Der Speicher dieses Browsers ist voll.' }; }
          urls.set(id, URL.createObjectURL(blob));
          return { id, url: urls.get(id), sizeBytes: blob.size, contentType: blob.type };
        },
        async delete(id) {
          await run(store, 'readwrite', s => s.delete(id));
          if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
          return { deleted: true };
        }
      };
    } catch { return null; }
  })();

  /* Download */
  const downloads = {
    async save({ filename, data }) {
      const a = document.createElement('a'), url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return { status: 'saved' };
    }
  };

  const parts = { db, downloads, user: { id: async () => 'lokal' } };
  window.claude = { use: async name => name === 'assets' ? assets : parts[name] || null };
})();
