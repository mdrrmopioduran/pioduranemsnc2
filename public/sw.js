/// <reference lib="webworker" />

// ============================================================
// PIO DURAN EMS NCII — Enhanced Service Worker v4
// Offline-First PWA — all media pre-cached for full offline use
// ============================================================

const CACHE_VERSION = 'v4'
const STATIC_CACHE = `ems-static-${CACHE_VERSION}`
const DYNAMIC_CACHE = `ems-dynamic-${CACHE_VERSION}`
const MEDIA_CACHE = `ems-media-${CACHE_VERSION}`
const API_CACHE = `ems-api-${CACHE_VERSION}`
const AUDIO_CACHE = `ems-audio-${CACHE_VERSION}`

// Cache limits
const MAX_DYNAMIC_ENTRIES = 200
const MAX_API_ENTRIES = 100
const MAX_MEDIA_ENTRIES = 200
const MAX_CACHE_AGE_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

// ==================== Pre-cache Manifest ====================
const PRECACHE_ASSETS = [
  // Core app shell
  '/',
  '/manifest.json',
  '/offline.html',
  '/offline-media.html',

  // Branding
  '/pio-duran-ems-logo.png',
  '/logo.svg',

  // PWA icons
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',

  // Equipment images
  '/equipment/equipment_p1_img1.png',
  '/equipment/equipment_p1_img2.png',
  '/equipment/equipment_p1_img3.png',
  '/equipment/equipment_p2_img1.png',
  '/equipment/equipment_p2_img2.png',
  '/equipment/equipment_p2_img3.png',
  '/equipment/equipment_p2_img4.png',
  '/equipment/equipment_p2_img5.png',
  '/equipment/equipment_p3_img1.png',
  '/equipment/equipment_p3_img2.png',
  '/equipment/equipment_p3_img3.png',
  '/equipment/equipment_p3_img4.png',
  '/equipment/equipment_p3_img5.png',
  '/equipment/equipment_p4_img1.png',
  '/equipment/equipment_p4_img2.png',

  // Infographic images
  '/infographics/1778208113904.png',
  '/infographics/aed_operation_steps_1.jpg',
  '/infographics/aha_2025_cpr_flowchart_1.jpg',
  '/infographics/airway_management_infographic_2.jpg',
  '/infographics/chain_of_survival_infographic_1.jpg',
  '/infographics/ems_ncii_creative_poster_1.png',
  '/infographics/ems_ncii_creative_poster_2.png',
  '/infographics/ems_primary_secondary_survey_infographic_1.jpg',
  '/infographics/immobilization_splinting_infographic_2.jpg',
  '/infographics/patient_assessment_flowchart_1.jpg',
  '/infographics/start_triage_flowchart_1.jpg',
  '/infographics/tesda_ems_equipment_guide_part1_1.png',
  '/infographics/tesda_ems_equipment_guide_part2_1.png',
  '/infographics/trauma_assessment_flowchart_2.jpg',
  '/infographics/triage_system_mci_infographic_1.jpg',
]

// Audio tracks — cached separately for offline playback
const AUDIO_ASSETS = [
  '/audio/assessment-guide.mp3',
  '/audio/ems-assessment-podcast-simulation.mp3',
  '/audio/ems-nc2-assessment-qa.mp3',
  '/audio/patient-assessment-bls-skills.mp3',
  '/audio/proper-bandaging-techniques.mp3',
  '/audio/quick-first-aid-guide.mp3',
  '/audio/road-safety-tips-ep1.mp3',
  '/audio/road-safety-tips-ep2.mp3',
  '/audio/vehicular-accident-response.mp3',
]

// Routes matched by prefix for cache-first strategy
const CACHE_FIRST_PREFIXES = [
  '/equipment/',
  '/icons/',
  '/infographics/',
  '/audio/',
]

// File extensions that trigger cache-first strategy
const CACHE_FIRST_EXTENSIONS = /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|eot|webp|avif|webm|mp3|wav|ogg)$/

// API routes that should be cached (network-first with cache fallback)
const CACHEABLE_API_PREFIXES = ['/api/chat']

// ==================== Utility Functions ====================

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  if (keys.length <= maxEntries) return
  const deleteCount = keys.length - maxEntries
  await Promise.all(keys.slice(0, deleteCount).map((key) => cache.delete(key)))
  console.log(`[SW] Trimmed ${deleteCount} entries from ${cacheName}`)
}

async function removeExpiredEntries(cacheName, maxAgeMs) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  const now = Date.now()
  let removed = 0
  for (const request of keys) {
    const response = await cache.match(request)
    if (!response) continue
    const dateHeader = response.headers.get('sw-cache-time')
    if (dateHeader) {
      const cacheTime = parseInt(dateHeader, 10)
      if (now - cacheTime > maxAgeMs) {
        await cache.delete(request)
        removed++
      }
    }
  }
  if (removed > 0) console.log(`[SW] Removed ${removed} expired entries from ${cacheName}`)
}

async function cacheWithTimestamp(cacheName, request, response) {
  const cache = await caches.open(cacheName)
  const headers = new Headers(response.headers)
  headers.set('sw-cache-time', Date.now().toString())
  const body = await response.arrayBuffer()
  const timestampedResponse = new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
  await cache.put(request, timestampedResponse)
}

// ==================== Install Event ====================
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker v4...')

  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE)
      console.log(`[SW] Pre-caching ${PRECACHE_ASSETS.length} static assets...`)

      const results = await Promise.allSettled(
        PRECACHE_ASSETS.map(async (url) => {
          try {
            await cache.add(url)
            return { url, ok: true }
          } catch (err) {
            console.warn(`[SW] Failed to cache: ${url}`, err.message)
            return { url, ok: false }
          }
        })
      )

      const succeeded = results.filter((r) => r.status === 'fulfilled' && r.value.ok).length
      console.log(`[SW] Pre-cached ${succeeded}/${results.length} static assets`)

      // Also pre-cache all audio files into AUDIO_CACHE
      const audioCache = await caches.open(AUDIO_CACHE)
      console.log(`[SW] Pre-caching ${AUDIO_ASSETS.length} audio tracks...`)

      const audioResults = await Promise.allSettled(
        AUDIO_ASSETS.map(async (url) => {
          try {
            await audioCache.add(url)
            return { url, ok: true }
          } catch (err) {
            console.warn(`[SW] Failed to cache audio: ${url}`, err.message)
            return { url, ok: false }
          }
        })
      )

      const audioSucceeded = audioResults.filter((r) => r.status === 'fulfilled' && r.value.ok).length
      console.log(`[SW] Pre-cached ${audioSucceeded}/${AUDIO_ASSETS.length} audio tracks`)

      // Activate immediately
      self.skipWaiting()
    })()
  )
})

// ==================== Activate Event ====================
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker v4...')

  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys()
      const currentCaches = [STATIC_CACHE, DYNAMIC_CACHE, MEDIA_CACHE, API_CACHE, AUDIO_CACHE]

      await Promise.all(
        cacheNames
          .filter((name) => !currentCaches.includes(name))
          .map(async (name) => {
            console.log(`[SW] Deleting old cache: ${name}`)
            await caches.delete(name)
          })
      )

      await Promise.all([
        removeExpiredEntries(DYNAMIC_CACHE, MAX_CACHE_AGE_MS),
        removeExpiredEntries(API_CACHE, MAX_CACHE_AGE_MS),
      ])

      await self.clients.claim()
      console.log('[SW] Service worker v4 activated')
    })()
  )
})

// ==================== Fetch Event ====================
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (request.method !== 'GET') return
  if (!url.protocol.startsWith('http')) return
  if (url.pathname.startsWith('/_next/') && url.pathname.includes('hmr')) return
  if (url.pathname.startsWith('/__next')) return

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request, url))
  } else if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request))
  } else if (isCacheFirstAsset(url)) {
    event.respondWith(handleCacheFirstRequest(request, url))
  } else {
    event.respondWith(handleNetworkFirstRequest(request))
  }
})

// ==================== Navigation (Network First) ====================
async function handleNavigationRequest(request) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      await cacheWithTimestamp(DYNAMIC_CACHE, request, response.clone())
    }
    return response
  } catch (error) {
    const cached = await caches.match(request)
    if (cached) return cached
    const offlinePage = await caches.match('/offline.html')
    if (offlinePage) return offlinePage
    return new Response(
      '<html><body style="font-family:sans-serif;text-align:center;padding:2rem;"><h1>You are offline</h1><p>Please check your internet connection and try again.</p></body></html>',
      { headers: { 'Content-Type': 'text/html' } }
    )
  }
}

// ==================== Cache First (for images, audio, static assets) ====================
async function handleCacheFirstRequest(request, url) {
  // Audio files use dedicated AUDIO_CACHE
  const cacheName = isAudioAsset(url) ? AUDIO_CACHE : isMediaAsset(url) ? MEDIA_CACHE : STATIC_CACHE

  const cached = await caches.match(request)
  if (cached) {
    revalidateInBackground(request, cacheName)
    return cached
  }

  try {
    const response = await fetch(request)
    if (response.ok) {
      await cacheWithTimestamp(cacheName, request, response.clone())
      await trimCache(cacheName, cacheName === AUDIO_CACHE ? 50 : cacheName === MEDIA_CACHE ? MAX_MEDIA_ENTRIES : MAX_DYNAMIC_ENTRIES)
    }
    return response
  } catch (error) {
    if (isImageAsset(url)) {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">' +
        '<rect fill="#f0f0f0" width="200" height="200"/>' +
        '<text x="100" y="100" text-anchor="middle" dominant-baseline="middle" fill="#999" font-size="12">Image unavailable offline</text>' +
        '</svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      )
    }

    if (isAudioAsset(url)) {
      return new Response('', {
        status: 503,
        statusText: 'Audio unavailable offline',
        headers: { 'Content-Type': 'audio/mpeg' },
      })
    }

    return new Response('', { status: 408, statusText: 'Offline' })
  }
}

// ==================== API (Network First) ====================
async function handleApiRequest(request, url) {
  const isCacheable = CACHEABLE_API_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
  try {
    const response = await fetch(request)
    if (response.ok && isCacheable) {
      await cacheWithTimestamp(API_CACHE, request, response.clone())
      await trimCache(API_CACHE, MAX_API_ENTRIES)
    }
    return response
  } catch (error) {
    if (isCacheable) {
      const cached = await caches.match(request)
      if (cached) return cached
    }
    return new Response(
      JSON.stringify({ success: false, error: 'You are offline. This feature requires an internet connection.', offline: true }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// ==================== Network First (default) ====================
async function handleNetworkFirstRequest(request) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      await cacheWithTimestamp(DYNAMIC_CACHE, request, response.clone())
      await trimCache(DYNAMIC_CACHE, MAX_DYNAMIC_ENTRIES)
    }
    return response
  } catch (error) {
    const cached = await caches.match(request)
    if (cached) return cached
    return new Response('', { status: 408, statusText: 'Offline' })
  }
}

// ==================== Background Revalidation ====================
async function revalidateInBackground(request, cacheName) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      await cacheWithTimestamp(cacheName, request, response)
    }
  } catch {
    // Cached version is still valid
  }
}

// ==================== Asset Type Helpers ====================
function isCacheFirstAsset(url) {
  return CACHE_FIRST_EXTENSIONS.test(url.pathname) ||
    CACHE_FIRST_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))
}

function isMediaAsset(url) {
  return url.pathname.startsWith('/infographics/') ||
    url.pathname.startsWith('/equipment/') ||
    /\.(jpg|jpeg|png|gif|webp|avif|webm)$/i.test(url.pathname)
}

function isImageAsset(url) {
  return /\.(png|jpg|jpeg|gif|svg|webp|avif|ico)$/i.test(url.pathname)
}

function isAudioAsset(url) {
  return url.pathname.startsWith('/audio/') || /\.(mp3|wav|ogg|webm)$/i.test(url.pathname)
}

// ==================== Background Sync ====================
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-progress') event.waitUntil(syncOfflineData('progress'))
  else if (event.tag === 'sync-exam-history') event.waitUntil(syncOfflineData('exam-history'))
  else if (event.tag === 'sync-statistics') event.waitUntil(syncOfflineData('statistics'))
  else if (event.tag === 'sync-all') {
    event.waitUntil(Promise.all([
      syncOfflineData('progress'),
      syncOfflineData('exam-history'),
      syncOfflineData('statistics'),
    ]))
  }
})

async function syncOfflineData(dataType) {
  try {
    const clients = await self.clients.matchAll({ type: 'window' })
    clients.forEach((client) => {
      client.postMessage({ type: 'SYNC_COMPLETE', dataType, timestamp: Date.now() })
    })
  } catch (error) {
    console.warn(`[SW] Sync failed for ${dataType}:`, error)
  }
}

// ==================== Periodic Background Sync ====================
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-content') event.waitUntil(updateCacheContent())
})

async function updateCacheContent() {
  try {
    const cache = await caches.open(STATIC_CACHE)
    await Promise.allSettled(
      ['/manifest.json', '/pio-duran-ems-logo.png'].map(async (url) => {
        try {
          const response = await fetch(url)
          if (response.ok) await cacheWithTimestamp(STATIC_CACHE, url, response)
        } catch { /* skip */ }
      })
    )
    const clients = await self.clients.matchAll({ type: 'window' })
    clients.forEach((client) => client.postMessage({ type: 'CONTENT_UPDATED', timestamp: Date.now() }))
  } catch (error) {
    console.warn('[SW] Periodic update failed:', error)
  }
}

// ==================== Message Handlers ====================
self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || !data.type) return

  switch (data.type) {
    case 'SKIP_WAITING':
      self.skipWaiting()
      break

    case 'CACHE_URLS':
      if (data.urls && Array.isArray(data.urls)) cacheUrlsOnDemand(data.urls)
      break

    case 'GET_CACHE_SIZE':
      getCacheSize().then((size) => {
        event.ports[0]?.postMessage({ type: 'CACHE_SIZE', ...size })
      })
      break

    case 'GET_OFFLINE_STATUS':
      getOfflineStatus().then((status) => {
        event.ports[0]?.postMessage({ type: 'OFFLINE_STATUS', ...status })
      })
      break

    case 'CLEAR_ALL_CACHES':
      clearAllCaches().then(() => {
        event.ports[0]?.postMessage({ type: 'CACHES_CLEARED' })
      })
      break

    case 'PREFETCH_MEDIA':
      if (data.urls && Array.isArray(data.urls)) prefetchMedia(data.urls)
      break

    case 'DOWNLOAD_ALL_AUDIO':
      downloadAllAudio().then((result) => {
        event.ports[0]?.postMessage({ type: 'AUDIO_DOWNLOAD_COMPLETE', ...result })
      })
      break

    case 'REQUEST_SYNC':
      requestBackgroundSync(data.tag || 'sync-all')
      break

    default:
      break
  }
})

// ==================== On-Demand Caching ====================
async function cacheUrlsOnDemand(urls) {
  const cache = await caches.open(DYNAMIC_CACHE)
  await Promise.allSettled(
    urls.map(async (url) => {
      try {
        const response = await fetch(url)
        if (response.ok) await cacheWithTimestamp(DYNAMIC_CACHE, url, response)
      } catch { /* skip */ }
    })
  )
  await trimCache(DYNAMIC_CACHE, MAX_DYNAMIC_ENTRIES)
}

// ==================== Media Prefetching ====================
async function prefetchMedia(urls) {
  const cache = await caches.open(MEDIA_CACHE)
  let succeeded = 0
  await Promise.allSettled(
    urls.map(async (url) => {
      try {
        const response = await fetch(url)
        if (response.ok) {
          await cacheWithTimestamp(MEDIA_CACHE, url, response)
          succeeded++
        }
      } catch { /* skip */ }
    })
  )
  await trimCache(MEDIA_CACHE, MAX_MEDIA_ENTRIES)

  const clients = await self.clients.matchAll({ type: 'window' })
  clients.forEach((client) => {
    client.postMessage({ type: 'PREFETCH_COMPLETE', total: urls.length, succeeded, timestamp: Date.now() })
  })
}

// ==================== Download All Audio ====================
async function downloadAllAudio() {
  const cache = await caches.open(AUDIO_CACHE)
  let succeeded = 0
  let failed = 0
  let totalBytes = 0

  const results = await Promise.allSettled(
    AUDIO_ASSETS.map(async (url) => {
      try {
        const response = await fetch(url)
        if (response.ok) {
          const contentLength = parseInt(response.headers.get('content-length') || '0', 10)
          totalBytes += contentLength
          await cacheWithTimestamp(AUDIO_CACHE, url, response)
          succeeded++

          // Notify progress
          const clients = await self.clients.matchAll({ type: 'window' })
          clients.forEach((client) => {
            client.postMessage({
              type: 'AUDIO_DOWNLOAD_PROGRESS',
              current: succeeded + failed,
              total: AUDIO_ASSETS.length,
              url,
            })
          })
        } else {
          failed++
        }
      } catch {
        failed++
      }
    })
  )

  // Also check static cache for audio already cached there
  const staticCache = await caches.open(STATIC_CACHE)
  for (const url of AUDIO_ASSETS) {
    const existing = await staticCache.match(url)
    if (existing) {
      await cache.put(url, existing)
    }
  }

  return {
    total: AUDIO_ASSETS.length,
    succeeded,
    failed,
    totalBytes,
  }
}

// ==================== Offline Status Check ====================
async function getOfflineStatus() {
  const audioCache = await caches.open(AUDIO_CACHE)
  const mediaCache = await caches.open(MEDIA_CACHE)
  const staticCache = await caches.open(STATIC_CACHE)

  const audioKeys = await audioCache.keys()
  const mediaKeys = await mediaCache.keys()
  const staticKeys = await staticCache.keys()

  const audioCached = AUDIO_ASSETS.filter(url => {
    return audioKeys.some(k => k.url.endsWith(url))
  }).length

  let storageEstimate = null
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate()
      storageEstimate = { usage: estimate.usage || 0, quota: estimate.quota || 0 }
    } catch { /* not available */ }
  }

  return {
    audioCached,
    audioTotal: AUDIO_ASSETS.length,
    imagesCached: mediaKeys.length + staticKeys.filter(k => /\.(png|jpg|jpeg|gif|svg|webp)$/i.test(k.url)).length,
    totalEntries: audioKeys.length + mediaKeys.length + staticKeys.length,
    storageEstimate,
    isPersistent: navigator.storage?.persisted ? await navigator.storage.persisted() : false,
  }
}

// ==================== Cache Size Reporting ====================
async function getCacheSize() {
  const cacheNames = [STATIC_CACHE, DYNAMIC_CACHE, MEDIA_CACHE, API_CACHE, AUDIO_CACHE]
  let totalEntries = 0
  const breakdown = {}

  for (const name of cacheNames) {
    const cache = await caches.open(name)
    const keys = await cache.keys()
    breakdown[name] = keys.length
    totalEntries += keys.length
  }

  let storageEstimate = null
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate()
      storageEstimate = { usage: estimate.usage || 0, quota: estimate.quota || 0 }
    } catch { /* not available */ }
  }

  return { totalEntries, breakdown, storageEstimate }
}

// ==================== Cache Clearing ====================
async function clearAllCaches() {
  const cacheNames = await caches.keys()
  await Promise.all(cacheNames.map((name) => caches.delete(name)))
  console.log('[SW] All caches cleared')
}

// ==================== Background Sync Request ====================
async function requestBackgroundSync(tag) {
  try {
    const registration = await self.registration
    await registration.sync.register(tag)
  } catch (error) {
    await syncOfflineData(tag.replace('sync-', ''))
  }
}

// ==================== Push Notification ====================
self.addEventListener('push', (event) => {
  if (!event.data) return
  const data = event.data.json()
  event.waitUntil(self.registration.showNotification(data.title || 'EMS NCII Update', {
    body: data.body || 'New content is available.',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: { url: data.url || '/' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) return client.focus()
      }
      return self.clients.openWindow(url)
    })
  )
})
