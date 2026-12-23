/* Chama do Espírito: cópia offline da página e dos ícones.
   Depois da primeira abertura com internet, o jogo abre e joga sem conexão. */
const CACHE = 'chama-do-espirito-v6';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((guardado) => {
      const rede = fetch(e.request).then((resposta) => {
        if (resposta && resposta.ok && new URL(e.request.url).origin === self.location.origin) {
          const copia = resposta.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return resposta;
      }).catch(() => guardado);
      /* Página do jogo: serve a cópia na hora e atualiza em segundo plano. */
      return guardado || rede;
    })
  );
});
