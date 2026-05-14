'use client'

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { useToast } from '@/hooks/use-toast'
import { useTranslation } from '@/hooks/use-translation'
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Headphones, Mic, Heart, AlertTriangle, Truck, ShieldCheck,
  GraduationCap, BookOpen, ChevronDown, Repeat, ListMusic,
  Clock, RotateCcw, CheckCircle2, ClipboardCheck
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// ==================== AUDIO TRACK DATA ====================

interface AudioTrack {
  id: string
  title: string
  titleFil: string
  url: string // CDN or local audio URL
  duration: number // seconds (estimated, will be updated)
  category: 'assessment' | 'simulation' | 'safety' | 'first-aid' | 'bls' | 'general'
  icon: React.ElementType
  color: string
  description: string
  descriptionFil: string
}

const audioTracks: AudioTrack[] = [
  {
    id: 'patient-assessment-bls',
    title: 'Patient Assessment and BLS Skills',
    titleFil: 'Patient Assessment at Basic Life Support (BLS) Skills',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_d8cb12ce-ae17-4c5d-a968-11f1c10fbc50-1778768267.mp3',
    duration: 0,
    category: 'bls',
    icon: Heart,
    color: '#ef4444',
    description: 'Comprehensive guide to patient assessment and basic life support techniques including CPR and AED use.',
    descriptionFil: 'Gabay sa patient assessment at mga teknik sa Basic Life Support kabilang ang CPR at paggamit ng AED.',
  },
  {
    id: 'ems-assessment-podcast',
    title: 'EMS Assessment Podcast Simulation',
    titleFil: 'Simulation ng EMS Assessment sa Podcast',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_837a542a-7f2d-4e5b-b0e9-6dd609952ab8-1778767547.mp3',
    duration: 0,
    category: 'assessment',
    icon: Mic,
    color: '#3b82f6',
    description: 'Podcast-style simulation of a complete EMS assessment scenario with step-by-step walkthrough.',
    descriptionFil: 'Simulation ng EMS assessment sa podcast format na may sunod-sunod na gabay.',
  },
  {
    id: 'ems-nc2-qa',
    title: 'EMS NC II Assessment Q&A',
    titleFil: 'Mga Tanong at Sagot sa EMS NC II Assessment',
    url: '/audio/ems-nc2-assessment-qa.mp3',
    duration: 0,
    category: 'assessment',
    icon: GraduationCap,
    color: '#8b5cf6',
    description: 'Common questions and answers for the EMS NC II assessment exam preparation.',
    descriptionFil: 'Mga karaniwang tanong at sagot para sa pagsusulit ng EMS NC II.',
  },
  {
    id: 'vehicular-accident-sim',
    title: 'Vehicular Accident Response Simulation',
    titleFil: 'Simulation ng Vehicular Accident Response',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_10126e0c-4be6-467e-910c-3a377e7fed7b-1778763719.mp3',
    duration: 0,
    category: 'simulation',
    icon: Truck,
    color: '#f97316',
    description: 'Simulation of emergency response to a vehicular accident including scene safety and patient extraction.',
    descriptionFil: 'Simulation ng pagtugon sa vehicular accident kabilang ang scene safety at patient extraction.',
  },
  {
    id: 'first-aid-guide',
    title: 'Quick First Aid Guide',
    titleFil: 'Mabilisang Gabay sa Unang Lunas',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_09a03211-b267-4a5d-bf44-ca3ed97eba9e-1778770743.mp3',
    duration: 0,
    category: 'first-aid',
    icon: AlertTriangle,
    color: '#dc2626',
    description: 'AI-generated podcast with quick first aid procedures for common emergencies.',
    descriptionFil: 'AI-generated podcast na may mabilisang pamamaraan sa unang lunas para sa mga karaniwang emerhensiya.',
  },
  {
    id: 'road-safety-ep1',
    title: 'Road Safety Tips for EMS Drivers (EP1)',
    titleFil: 'Road Safety Tips para sa EMS Drivers (EP1)',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_248c0c25-03ac-4451-81b5-28f582ffc8b7-1778769242.mp3',
    duration: 0,
    category: 'safety',
    icon: ShieldCheck,
    color: '#06b6d4',
    description: 'Episode 1: Essential road safety tips and defensive driving techniques for EMS ambulance operators.',
    descriptionFil: 'Episode 1: Mga mahahalagang road safety tips at defensive driving techniques para sa EMS ambulance operators.',
  },
  {
    id: 'road-safety-ep2',
    title: 'Road Safety Tips for EMS Drivers (EP2)',
    titleFil: 'Road Safety Tips para sa EMS Drivers (EP2)',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_e6340e0e-67c7-41bc-b7ea-7bed879d44db-1778770610.mp3',
    duration: 0,
    category: 'safety',
    icon: ShieldCheck,
    color: '#0284c7',
    description: 'Episode 2: Advanced road safety strategies and emergency vehicle operation protocols.',
    descriptionFil: 'Episode 2: Advanced na road safety strategies at emergency vehicle operation protocols.',
  },
  {
    id: 'proper-banding',
    title: 'Proper Bandaging Techniques',
    titleFil: 'Tamang Paraan ng Pagbibenda',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_a4b2aa1a-2284-498e-bcab-316ee55e5380-1778769577.mp3',
    duration: 0,
    category: 'first-aid',
    icon: BookOpen,
    color: '#10b981',
    description: 'Step-by-step guide to proper bandaging and wound care techniques used in emergency situations.',
    descriptionFil: 'Sunod-sunod na gabay sa tamang pagbibenda at pag-aalaga ng sugat sa mga emergency situations.',
  },
  {
    id: 'assessment-guide',
    title: 'Assessment Guide',
    titleFil: 'Gabay sa Assessment',
    url: 'https://cdn.ng-resource.com/product/resource/notegpt/podcast/2026/05/14/podcast_efae7425-c68e-46ca-882b-81da8be7898b-1778769022.mp3',
    duration: 0,
    category: 'assessment',
    icon: ClipboardCheck,
    color: '#6366f1',
    description: 'Complete guide to performing patient assessment for the NC II competency evaluation.',
    descriptionFil: 'Kumpletong gabay sa paggawa ng patient assessment para sa NC II competency evaluation.',
  },
]

// ==================== HELPERS ====================

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatDuration(seconds: number): string {
  if (seconds >= 3600) {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    return `${h}h ${m}m`
  }
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

// ==================== MAIN COMPONENT ====================

export function AudioReviewerSection() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const lang = t('common.lang')

  const audioRef = useRef<HTMLAudioElement>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Playback state
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isRepeat, setIsRepeat] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // UI state
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [expandedTrack, setExpandedTrack] = useState<string | null>(null)
  const [completedTracks, setCompletedTracks] = useState<Set<string>>(new Set())
  const [trackDurations, setTrackDurations] = useState<Record<string, number>>({})

  const categories = [
    { id: 'all', label: t('common.all'), icon: ListMusic },
    { id: 'assessment', label: 'Assessment', icon: ClipboardCheck },
    { id: 'simulation', label: 'Simulation', icon: Truck },
    { id: 'safety', label: 'Safety', icon: ShieldCheck },
    { id: 'first-aid', label: 'First Aid', icon: AlertTriangle },
    { id: 'bls', label: 'BLS', icon: Heart },
  ]

  // Filter tracks
  const filteredTracks = useMemo(() => {
    return audioTracks.filter(track => activeCategory === 'all' || track.category === activeCategory)
  }, [activeCategory])

  // Play/Pause logic
  const togglePlay = useCallback(() => {
    if (!audioRef.current || !currentTrack) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    } else {
      audioRef.current.play().catch(() => {
        toast({ title: 'Playback Error', description: 'Could not play audio. Please try again.', variant: 'destructive' })
      })
      setIsPlaying(true)
      progressIntervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime)
        }
      }, 200)
    }
  }, [isPlaying, currentTrack, toast])

  // Seek
  const handleSeek = useCallback((value: number[]) => {
    if (!audioRef.current) return
    const time = value[0]
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }, [])

  // Volume
  const handleVolumeChange = useCallback((value: number[]) => {
    const vol = value[0]
    setVolume(vol)
    setIsMuted(vol === 0)
    if (audioRef.current) audioRef.current.volume = vol
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMuted = !prev
      if (audioRef.current) audioRef.current.volume = newMuted ? 0 : volume
      return newMuted
    })
  }, [volume])

  // Playback rate
  const cyclePlaybackRate = useCallback(() => {
    const rates = [0.75, 1, 1.25, 1.5, 2]
    const currentIndex = rates.indexOf(playbackRate)
    const nextRate = rates[(currentIndex + 1) % rates.length]
    setPlaybackRate(nextRate)
    if (audioRef.current) audioRef.current.playbackRate = nextRate
  }, [playbackRate])

  // Select track
  const selectTrack = useCallback((track: AudioTrack) => {
    if (currentTrack?.id === track.id) {
      togglePlay()
      return
    }

    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)

    setCurrentTrack(track)
    setIsPlaying(true)
    setIsLoading(true)
    setCurrentTime(0)
    setExpandedTrack(track.id)

    // Reset audio source
    if (audioRef.current) {
      audioRef.current.src = track.url
      audioRef.current.load()
      audioRef.current.play().then(() => {
        setIsLoading(false)
        progressIntervalRef.current = setInterval(() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime)
          }
        }, 200)
      }).catch(() => {
        setIsLoading(false)
        toast({ title: 'Playback Error', description: 'Could not play this track.', variant: 'destructive' })
      })
    }
  }, [currentTrack, togglePlay, toast])

  // Next/Previous
  const playNext = useCallback(() => {
    if (!currentTrack) return
    const idx = filteredTracks.findIndex(t => t.id === currentTrack.id)
    const nextIdx = idx + 1
    if (nextIdx < filteredTracks.length) {
      selectTrack(filteredTracks[nextIdx])
    } else if (isRepeat) {
      selectTrack(filteredTracks[0])
    } else {
      setIsPlaying(false)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    }
  }, [currentTrack, filteredTracks, isRepeat, selectTrack])

  const playPrev = useCallback(() => {
    if (!currentTrack) return
    // If more than 3 seconds in, restart current track
    if (currentTime > 3) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        setCurrentTime(0)
      }
      return
    }
    const idx = filteredTracks.findIndex(t => t.id === currentTrack.id)
    const prevIdx = Math.max(0, idx - 1)
    selectTrack(filteredTracks[prevIdx])
  }, [currentTrack, filteredTracks, currentTime, selectTrack])

  // Audio events
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleLoadedMetadata = () => {
      setDuration(audio.duration)
      // Cache duration
      if (currentTrack) {
        setTrackDurations(prev => ({ ...prev, [currentTrack.id]: audio.duration }))
      }
      setIsLoading(false)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      setCurrentTime(0)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
      if (currentTrack) {
        setCompletedTracks(prev => new Set([...prev, currentTrack.id]))
      }
      playNext()
    }

    const handleError = () => {
      setIsLoading(false)
      toast({ title: 'Audio Error', description: 'Failed to load audio file.', variant: 'destructive' })
    }

    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    }
  }, [currentTrack, playNext, toast])

  // Load durations for all tracks on mount
  useEffect(() => {
    const tempAudio = new Audio()
    audioTracks.forEach(track => {
      const a = new Audio()
      a.preload = 'metadata'
      a.src = track.url
      a.addEventListener('loadedmetadata', () => {
        setTrackDurations(prev => ({ ...prev, [track.id]: a.duration }))
      })
    })
    return () => { tempAudio.src = '' }
  }, [])

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  // ==================== RENDER ====================

  return (
    <div className="content-transition space-y-4">
      {/* Hidden audio element */}
      <audio ref={audioRef} preload="metadata" />

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => {
          const CatIcon = cat.icon
          return (
            <button
              key={cat.id}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                activeCategory === cat.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
              )}
              onClick={() => setActiveCategory(cat.id)}
            >
              <CatIcon className="w-3 h-3" />
              <span>{cat.label}</span>
            </button>
          )
        })}
      </div>

      {/* Track list header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredTracks.length} {filteredTracks.length === 1 ? 'track' : 'tracks'}
          {activeCategory !== 'all' && ` in ${categories.find(c => c.id === activeCategory)?.label}`}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ListMusic className="w-3.5 h-3.5" />
          <span>Audio Reviewer</span>
        </div>
      </div>

      {/* Track list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredTracks.map((track, index) => {
            const TrackIcon = track.icon
            const isActive = currentTrack?.id === track.id
            const isExpanded = expandedTrack === track.id
            const isCompleted = completedTracks.has(track.id)
            const cachedDuration = trackDurations[track.id]

            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
                layout
              >
                <Card
                  className={cn(
                    'card-modern overflow-hidden transition-all duration-200',
                    isActive && 'ring-2 ring-primary/40 shadow-lg',
                    isCompleted && !isActive && 'opacity-80'
                  )}
                >
                  <CardContent className="p-0">
                    {/* Track header row */}
                    <div
                      role="button"
                      tabIndex={0}
                      className="w-full text-left p-3 sm:p-4 flex items-center gap-3 hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={() => selectTrack(track)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          selectTrack(track)
                        }
                      }}
                    >
                      {/* Play button / Index */}
                      <div
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200"
                        style={{
                          backgroundColor: isActive
                            ? `${track.color}20`
                            : `${track.color}10`,
                          color: isActive ? track.color : undefined
                        }}
                      >
                        {isActive && isPlaying ? (
                          <motion.div
                            className="flex items-end gap-[2px] h-4"
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1.2, repeat: Infinity }}
                          >
                            <span className="w-[3px] rounded-full" style={{ backgroundColor: track.color, height: '60%' }} />
                            <span className="w-[3px] rounded-full" style={{ backgroundColor: track.color, height: '100%' }} />
                            <span className="w-[3px] rounded-full" style={{ backgroundColor: track.color, height: '40%' }} />
                            <span className="w-[3px] rounded-full" style={{ backgroundColor: track.color, height: '80%' }} />
                          </motion.div>
                        ) : isActive ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <TrackIcon className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                        )}
                      </div>

                      {/* Track info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className={cn(
                            'font-semibold text-sm truncate',
                            isActive && 'text-primary'
                          )}>
                            {lang === 'fil' ? track.titleFil : track.title}
                          </h4>
                          {isCompleted && (
                            <Badge className="text-[9px] bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-0 flex-shrink-0 gap-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Done
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge
                            variant="outline"
                            className="text-[10px] capitalize px-1.5 py-0"
                            style={{ borderColor: `${track.color}40`, color: track.color }}
                          >
                            {track.category}
                          </Badge>
                          {cachedDuration > 0 && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(cachedDuration)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Play button */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          variant={isActive ? 'default' : 'ghost'}
                          size="sm"
                          className={cn(
                            'h-9 w-9 p-0 rounded-full',
                            isActive && 'shadow-md'
                          )}
                          style={isActive ? { backgroundColor: track.color } : undefined}
                          onClick={(e) => {
                            e.stopPropagation()
                            selectTrack(track)
                          }}
                        >
                          {isActive && isPlaying ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" />
                          )}
                        </Button>
                        <button
                          className="p-1 rounded hover:bg-muted transition-colors sm:hidden"
                          onClick={(e) => {
                            e.stopPropagation()
                            setExpandedTrack(isExpanded ? null : track.id)
                          }}
                        >
                          <ChevronDown className={cn(
                            'w-4 h-4 text-muted-foreground transition-transform',
                            isExpanded && 'rotate-180'
                          )} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded description + progress (mobile & when active) */}
                    <AnimatePresence>
                      {(isExpanded || isActive) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-0 border-t border-border/50 mt-0 pt-3">
                            {/* Description */}
                            <p className="text-xs text-muted-foreground mb-3">
                              {lang === 'fil' ? track.descriptionFil : track.description}
                            </p>

                            {/* Progress bar (only for active track) */}
                            {isActive && duration > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                  <span className="text-[11px] text-muted-foreground tabular-nums w-10 text-right">
                                    {formatTime(currentTime)}
                                  </span>
                                  <Slider
                                    value={[currentTime]}
                                    min={0}
                                    max={duration}
                                    step={0.5}
                                    onValueChange={handleSeek}
                                    className="flex-1"
                                  />
                                  <span className="text-[11px] text-muted-foreground tabular-nums w-10">
                                    {formatTime(duration)}
                                  </span>
                                </div>

                                {/* Controls row */}
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1">
                                    {/* Previous */}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0 rounded-full"
                                      onClick={playPrev}
                                    >
                                      <SkipBack className="w-3.5 h-3.5" />
                                    </Button>
                                    {/* Play/Pause */}
                                    <Button
                                      size="sm"
                                      className="h-9 w-9 p-0 rounded-full"
                                      style={{ backgroundColor: track.color }}
                                      onClick={togglePlay}
                                      disabled={isLoading}
                                    >
                                      {isLoading ? (
                                        <RotateCcw className="w-4 h-4 animate-spin" />
                                      ) : isPlaying ? (
                                        <Pause className="w-4 h-4" />
                                      ) : (
                                        <Play className="w-4 h-4 ml-0.5" />
                                      )}
                                    </Button>
                                    {/* Next */}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0 rounded-full"
                                      onClick={playNext}
                                    >
                                      <SkipForward className="w-3.5 h-3.5" />
                                    </Button>
                                    {/* Repeat */}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className={cn('h-8 w-8 p-0 rounded-full', isRepeat && 'text-primary')}
                                      onClick={() => setIsRepeat(!isRepeat)}
                                    >
                                      <Repeat className="w-3.5 h-3.5" />
                                    </Button>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    {/* Playback speed */}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 px-2 text-[10px] font-bold tabular-nums rounded-md"
                                      onClick={cyclePlaybackRate}
                                    >
                                      {playbackRate}x
                                    </Button>
                                    {/* Volume */}
                                    <button
                                      className="p-1 rounded hover:bg-muted transition-colors"
                                      onClick={toggleMute}
                                    >
                                      {isMuted || volume === 0 ? (
                                        <VolumeX className="w-4 h-4 text-muted-foreground" />
                                      ) : (
                                        <Volume2 className="w-4 h-4 text-muted-foreground" />
                                      )}
                                    </button>
                                    <div className="w-16 hidden sm:block">
                                      <Slider
                                        value={[isMuted ? 0 : volume]}
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        onValueChange={handleVolumeChange}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Bottom Player Bar (sticky when playing) */}
      <AnimatePresence>
        {currentTrack && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <Card className="card-modern overflow-hidden shadow-xl border-t-2" style={{ borderTopColor: currentTrack.color }}>
              <CardContent className="p-3">
                {/* Progress thin line at top */}
                <div className="w-full h-1 bg-muted rounded-full mb-2 overflow-hidden cursor-pointer"
                  onClick={(e) => {
                    if (!audioRef.current || !duration) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    const pct = (e.clientX - rect.left) / rect.width
                    audioRef.current.currentTime = pct * duration
                    setCurrentTime(pct * duration)
                  }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: currentTrack.color }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.2 }}
                  />
                </div>

                <div className="flex items-center gap-3">
                  {/* Track info */}
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div
                      className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${currentTrack.color}20`, color: currentTrack.color }}
                    >
                      {isPlaying ? (
                        <motion.div
                          className="flex items-end gap-[1px] h-3"
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          <span className="w-[2px] rounded-full" style={{ backgroundColor: currentTrack.color, height: '50%' }} />
                          <span className="w-[2px] rounded-full" style={{ backgroundColor: currentTrack.color, height: '100%' }} />
                          <span className="w-[2px] rounded-full" style={{ backgroundColor: currentTrack.color, height: '30%' }} />
                        </motion.div>
                      ) : (
                        <Headphones className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">
                        {lang === 'fil' ? currentTrack.titleFil : currentTrack.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground tabular-nums">
                        {formatTime(currentTime)} / {formatTime(duration || trackDurations[currentTrack.id] || 0)}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={playPrev}>
                      <SkipBack className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 w-8 p-0 rounded-full"
                      style={{ backgroundColor: currentTrack.color }}
                      onClick={togglePlay}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={playNext}>
                      <SkipForward className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* Extra controls (desktop) */}
                  <div className="hidden sm:flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn('h-7 px-2 text-[10px] font-bold tabular-nums', isRepeat && 'text-primary')}
                      onClick={cyclePlaybackRate}
                    >
                      {playbackRate}x
                    </Button>
                    <button className="p-1 rounded hover:bg-muted" onClick={toggleMute}>
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
                      )}
                    </button>
                    <div className="w-20">
                      <Slider
                        value={[isMuted ? 0 : volume]}
                        min={0}
                        max={1}
                        step={0.05}
                        onValueChange={handleVolumeChange}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn('h-7 w-7 p-0', isRepeat && 'text-primary')}
                      onClick={() => setIsRepeat(!isRepeat)}
                    >
                      <Repeat className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {filteredTracks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="text-5xl mb-3">🎧</div>
          <h4 className="font-semibold text-foreground mb-1">No Tracks Found</h4>
          <p className="text-sm text-muted-foreground max-w-xs">
            Try selecting a different category to find audio tracks.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 gap-1.5"
            onClick={() => setActiveCategory('all')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Show all
          </Button>
        </div>
      )}
    </div>
  )
}


