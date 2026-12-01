const SCOPE = self.registration.scope
const PREFIX = 'rust-go-academy-shell-'
const CACHE = `${PREFIX}v2`

self.addEventListener('install', event => event.waitUntil((async () => {
  const response = await fetch(new URL('offline-assets.json', SCOPE), { cache: 'no-store' })
  if (!response.ok) throw new Error('Offline asset list unavailable')
  const assets = await response.json()
  const cache = await caches.open(CACHE)
  await cache.addAll([SCOPE, ...assets.map(asset => new URL(asset, SCOPE).href)])
  await self.skipWaiting()
})()))

self.addEventListener('activate', event => event.waitUntil((async () => {
  const oldCaches = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE)
  await Promise.all(oldCaches.map(key => caches.delete(key)))
  await self.clients.claim()
})()))

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    if (request.mode === 'navigate') {
      try {
        return await fetch(request)
      } catch {
        return await cache.match(SCOPE) ?? Response.error()
      }
    }
    return await cache.match(request) ?? fetch(request)
  })())
})
