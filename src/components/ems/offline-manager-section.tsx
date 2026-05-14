'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Download,
  HardDrive,
  Wifi,
  WifiOff,
  Headphones,
  ImageIcon,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Shield,
  Loader2,
  CloudOff,
} from 'lucide-react'
import { usePWA } from '@/hooks/use-pwa'
import { useTranslation } from '@/hooks/use-translation'

export function OfflineManagerSection() {
  const { t } = useTranslation()
  const {
    isOnline,
    isInstalled,
    offlineStatus,
    downloadProgress,
    isDownloading,
    refreshOfflineStatus,
    downloadAllAudio,
    clearAllCaches,
    requestPersistentStorage,
    formatBytes,
  } = usePWA()

  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    refreshOfflineStatus()
  }, [refreshOfflineStatus])

  const handleDownloadAudio = async () => {
    if (!isOnline) return
    await downloadAllAudio()
  }

  const handleRefreshStatus = async () => {
    setIsRefreshing(true)
    await refreshOfflineStatus()
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  const handleClearCache = async () => {
    await clearAllCaches()
    await refreshOfflineStatus()
  }

  const handleRequestPersistent = async () => {
    await requestPersistentStorage()
  }

  const audioReady = offlineStatus ? offlineStatus.audioCached >= offlineStatus.audioTotal : false
  const totalAudio = offlineStatus?.audioTotal || 9
  const cachedAudio = offlineStatus?.audioCached || 0
  const cachedImages = offlineStatus?.imagesCached || 0
  const totalImages = 15 + 16 // equipment + infographics
  const usage = offlineStatus?.storageEstimate?.usage || 0
  const quota = offlineStatus?.storageEstimate?.quota || 0
  const usagePercent = quota > 0 ? Math.min(Math.round((usage / quota) * 100), 100) : 0

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-primary" />
          {t('offline.manager') || 'Offline Manager'}
        </h3>
        <Badge variant={isOnline ? 'default' : 'secondary'} className="text-[10px] gap-1">
          {isOnline ? (
            <>
              <Wifi className="w-3 h-3" />
              Online
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3" />
              Offline
            </>
          )}
        </Badge>
      </div>

      {/* Storage Usage */}
      <Card className="card-modern overflow-hidden">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Storage Used</span>
            <span className="text-xs font-semibold">
              {formatBytes(usage)} {quota > 0 ? `/ ${formatBytes(quota)}` : ''}
            </span>
          </div>
          <Progress value={usagePercent} className="h-2" />
          {quota > 0 && usagePercent > 80 && (
            <p className="text-[10px] text-amber-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Storage is getting full. Consider clearing cache.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Audio Tracks */}
      <Card className="card-modern overflow-hidden">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                <Headphones className="w-4 h-4 text-rose-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Audio Tracks</p>
                <p className="text-[10px] text-muted-foreground">
                  {cachedAudio} / {totalAudio} cached
                </p>
              </div>
            </div>
            {audioReady && (
              <Badge className="text-[9px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 gap-0.5">
                <CheckCircle2 className="w-2.5 h-2.5" /> Ready
              </Badge>
            )}
          </div>

          {isDownloading && downloadProgress ? (
            <div className="space-y-2">
              <Progress
                value={(downloadProgress.current / downloadProgress.total) * 100}
                className="h-2"
              />
              <p className="text-[10px] text-muted-foreground text-center">
                Downloading track {downloadProgress.current} of {downloadProgress.total}...
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalAudio }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-1.5 rounded-full transition-colors duration-300 ${
                      i < cachedAudio ? 'bg-rose-500' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
              <Button
                size="sm"
                className="w-full gap-2"
                variant={audioReady ? 'outline' : 'default'}
                disabled={!isOnline || isDownloading || audioReady}
                onClick={handleDownloadAudio}
              >
                {isDownloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : audioReady ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {isDownloading
                  ? 'Downloading...'
                  : audioReady
                    ? 'All Audio Downloaded'
                    : 'Download All Audio (~52 MB)'}
              </Button>
              {!isOnline && !audioReady && (
                <p className="text-[10px] text-center text-amber-600 flex items-center justify-center gap-1">
                  <CloudOff className="w-3 h-3" />
                  Connect to the internet to download
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Images */}
      <Card className="card-modern overflow-hidden">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center">
                <ImageIcon className="w-4 h-4 text-sky-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Images</p>
                <p className="text-[10px] text-muted-foreground">
                  {cachedImages} / ~{totalImages} cached (equipment + infographics)
                </p>
              </div>
            </div>
            {cachedImages > 0 && (
              <Badge className="text-[9px] bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400 border-0">
                Auto-cached
              </Badge>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground">
            Images are cached automatically when you view them. The app pre-caches essential images on install.
          </p>
        </CardContent>
      </Card>

      {/* Persistent Storage */}
      {!offlineStatus?.isPersistent && (
        <Card className="card-modern overflow-hidden border-amber-200 dark:border-amber-800/40">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Persistent Storage</p>
                <p className="text-[10px] text-muted-foreground">
                  Prevents browser from clearing cached data
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="w-full gap-2"
              onClick={handleRequestPersistent}
            >
              <Shield className="w-3.5 h-3.5" />
              Request Persistent Storage
            </Button>
          </CardContent>
        </Card>
      )}

      {/* App Install Status */}
      {!isInstalled && (
        <Card className="card-modern overflow-hidden border-dashed">
          <CardContent className="p-4 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Install this app for the best offline experience. Audio tracks and images are cached automatically on install.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5 text-xs"
          onClick={handleRefreshStatus}
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="flex-1 gap-1.5 text-xs text-destructive hover:text-destructive"
          onClick={handleClearCache}
        >
          <Trash2 className="w-3 h-3" />
          Clear Cache
        </Button>
      </div>
    </div>
  )
}
