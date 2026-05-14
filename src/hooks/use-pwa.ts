'use client'

import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react'

// ==================== Types ====================
interface CacheBreakdown {
  [cacheName: string]: number
}

interface StorageEstimate {
  usage: number
  quota: number
}

interface CacheSizeInfo {
  totalEntries: number
  breakdown: CacheBreakdown
  storageEstimate: StorageEstimate | null
}

interface OfflineStatus {
  audioCached: number
  audioTotal: number
  imagesCached: number
  totalEntries: number
  storageEstimate: StorageEstimate | null
  isPersistent: boolean
}

interface PWAState {
  isInstallable: boolean
  isInstalled: boolean
  updateAvailable: boolean
  lastSyncTime: number | null
  cacheSize: CacheSizeInfo | null
  offlineStatus: OfflineStatus | null
}

// ==================== Hook ====================
export function usePWA() {
  const [state, setState] = useState<PWAState>({
    isInstallable: false,
    isInstalled: false,
    updateAvailable: false,
    lastSyncTime: null,
    cacheSize: null,
    offlineStatus: null,
  })

  const [downloadProgress, setDownloadProgress] = useState<{ current: number; total: number; url: string } | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null)
  const waitingWorkerRef = useRef<ServiceWorker | null>(null)

  const isOnline = useSyncExternalStore(
    (callback) => {
      window.addEventListener('online', callback)
      window.addEventListener('offline', callback)
      return () => {
        window.removeEventListener('online', callback)
        window.removeEventListener('offline', callback)
      }
    },
    () => (typeof window !== 'undefined' ? navigator.onLine : true),
    () => true
  )

  // ==================== Service Worker Registration ====================
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
        registrationRef.current = registration

        const updateInterval = setInterval(() => {
          registration.update().catch(() => {})
        }, 30 * 60 * 1000)

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          if (!newWorker) return
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingWorkerRef.current = newWorker
              setState((prev) => ({ ...prev, updateAvailable: true }))
            }
          })
        })

        if (registration.waiting) {
          waitingWorkerRef.current = registration.waiting
          setState((prev) => ({ ...prev, updateAvailable: true }))
        }

        let refreshing = false
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true
            window.location.reload()
          }
        })

        const lastSync = localStorage.getItem('ems-last-sync')
        if (lastSync) setState((prev) => ({ ...prev, lastSyncTime: parseInt(lastSync, 10) }))

        console.log('[PWA] Service Worker registered')
      } catch (error) {
        console.warn('[PWA] Service Worker registration failed:', error)
      }
    }

    registerSW()
  }, [])

  // ==================== Listen for SW Messages ====================
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleMessage = (event: MessageEvent) => {
      const data = event.data
      if (!data?.type) return

      switch (data.type) {
        case 'SYNC_COMPLETE':
          const syncTime = data.timestamp || Date.now()
          localStorage.setItem('ems-last-sync', syncTime.toString())
          setState((prev) => ({ ...prev, lastSyncTime: syncTime }))
          break

        case 'CONTENT_UPDATED':
          break

        case 'PREFETCH_COMPLETE':
          break

        case 'AUDIO_DOWNLOAD_PROGRESS':
          setDownloadProgress({ current: data.current, total: data.total, url: data.url })
          break

        case 'AUDIO_DOWNLOAD_COMPLETE':
          setIsDownloading(false)
          setDownloadProgress(null)
          break
      }
    }

    navigator.serviceWorker?.addEventListener('message', handleMessage)
    return () => navigator.serviceWorker?.removeEventListener('message', handleMessage)
  }, [])

  // ==================== Online handler ====================
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleOnline = () => {
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.sync.register('sync-all').catch(() => {})
        })
      }
      const now = Date.now()
      localStorage.setItem('ems-last-sync', now.toString())
      setState((prev) => ({ ...prev, lastSyncTime: now }))
    }

    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [])

  // ==================== Update Management ====================
  const applyUpdate = useCallback(() => {
    const waitingWorker = waitingWorkerRef.current
    if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' })
  }, [])

  const dismissUpdate = useCallback(() => {
    setState((prev) => ({ ...prev, updateAvailable: false }))
  }, [])

  // ==================== Install Prompt ====================
  const handleInstall = useCallback(async () => {
    const prompt = deferredPromptRef.current
    if (!prompt) return
    try {
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      if (outcome === 'accepted') console.log('[PWA] User accepted install')
      deferredPromptRef.current = null
      setState((prev) => ({ ...prev, isInstallable: false }))
    } catch (error) {
      console.warn('[PWA] Install prompt failed:', error)
    }
  }, [])

  const [isInstalledInitial] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      deferredPromptRef.current = e as BeforeInstallPromptEvent
      setState((prev) => ({ ...prev, isInstallable: true }))
    }

    const handleAppInstalled = () => {
      deferredPromptRef.current = null
      setState((prev) => ({ ...prev, isInstallable: false, isInstalled: true }))
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  // ==================== Cache Size Reporting ====================
  const refreshCacheSize = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return

    return new Promise<CacheSizeInfo>((resolve) => {
      const messageChannel = new MessageChannel()
      messageChannel.port1.onmessage = (event) => {
        if (event.data?.type === 'CACHE_SIZE') {
          const info: CacheSizeInfo = {
            totalEntries: event.data.totalEntries || 0,
            breakdown: event.data.breakdown || {},
            storageEstimate: event.data.storageEstimate || null,
          }
          setState((prev) => ({ ...prev, cacheSize: info }))
          resolve(info)
        }
      }
      navigator.serviceWorker.controller.postMessage({ type: 'GET_CACHE_SIZE' }, [messageChannel.port2])
      setTimeout(() => resolve(null as unknown as CacheSizeInfo), 3000)
    })
  }, [])

  // ==================== Offline Status ====================
  const refreshOfflineStatus = useCallback(() => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return

    const messageChannel = new MessageChannel()
    messageChannel.port1.onmessage = (event) => {
      if (event.data?.type === 'OFFLINE_STATUS') {
        const info: OfflineStatus = {
          audioCached: event.data.audioCached || 0,
          audioTotal: event.data.audioTotal || 0,
          imagesCached: event.data.imagesCached || 0,
          totalEntries: event.data.totalEntries || 0,
          storageEstimate: event.data.storageEstimate || null,
          isPersistent: event.data.isPersistent || false,
        }
        setState((prev) => ({ ...prev, offlineStatus: info }))
      }
    }
    navigator.serviceWorker.controller.postMessage({ type: 'GET_OFFLINE_STATUS' }, [messageChannel.port2])
    setTimeout(() => {}, 3000)
  }, [])

  // ==================== Download All Audio for Offline ====================
  const downloadAllAudio = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return

    setIsDownloading(true)
    setDownloadProgress({ current: 0, total: 9, url: '' })

    return new Promise<void>((resolve) => {
      const messageChannel = new MessageChannel()
      messageChannel.port1.onmessage = (event) => {
        if (event.data?.type === 'AUDIO_DOWNLOAD_COMPLETE') {
          resolve()
        }
      }
      navigator.serviceWorker.controller.postMessage({ type: 'DOWNLOAD_ALL_AUDIO' }, [messageChannel.port2])
      setTimeout(() => {
        setIsDownloading(false)
        setDownloadProgress(null)
        resolve()
      }, 120000) // 2 min timeout
    })
  }, [])

  // ==================== Request Persistent Storage ====================
  const requestPersistentStorage = useCallback(async (): Promise<boolean> => {
    if (!('storage' in navigator) || !navigator.storage.persist) return false
    try {
      const granted = await navigator.storage.persist()
      if (granted) refreshOfflineStatus()
      return granted
    } catch {
      return false
    }
  }, [refreshOfflineStatus])

  // ==================== Clear All Caches ====================
  const clearAllCaches = useCallback(async () => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return

    return new Promise<void>((resolve) => {
      const messageChannel = new MessageChannel()
      messageChannel.port1.onmessage = () => {
        setState((prev) => ({ ...prev, cacheSize: null, offlineStatus: null }))
        resolve()
      }
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_ALL_CACHES' }, [messageChannel.port2])
      setTimeout(() => resolve(), 3000)
    })
  }, [])

  // ==================== Prefetch Media ====================
  const prefetchMedia = useCallback((urls: string[]) => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return
    navigator.serviceWorker.controller.postMessage({ type: 'PREFETCH_MEDIA', urls })
  }, [])

  // ==================== Cache URLs ====================
  const cacheUrls = useCallback((urls: string[]) => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return
    navigator.serviceWorker.controller.postMessage({ type: 'CACHE_URLS', urls })
  }, [])

  // ==================== Request Sync ====================
  const requestSync = useCallback((tag: string = 'sync-all') => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return
    navigator.serviceWorker.controller.postMessage({ type: 'REQUEST_SYNC', tag })
  }, [])

  // Format bytes to human-readable
  const formatBytes = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }, [])

  return {
    ...state,
    isInstalled: state.isInstalled || isInstalledInitial,
    isOnline,
    downloadProgress,
    isDownloading,

    // Actions
    installPrompt: state.isInstallable ? handleInstall : null,
    applyUpdate,
    dismissUpdate,
    refreshCacheSize,
    refreshOfflineStatus,
    clearAllCaches,
    prefetchMedia,
    cacheUrls,
    requestSync,
    downloadAllAudio,
    requestPersistentStorage,
    formatBytes,
  }
}

// ==================== BeforeInstallPromptEvent Type ====================
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
