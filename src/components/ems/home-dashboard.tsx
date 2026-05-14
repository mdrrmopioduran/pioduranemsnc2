'use client'

import React from 'react'
import { useAppStore, getLevelFromXp, getXpForNextLevel, BADGE_DEFINITIONS } from '@/store/app-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { roadmapTopics } from '@/data/roadmap'
import { cn } from '@/lib/utils'
import {
  BookOpen,
  ClipboardCheck,
  Flame,
  Trophy,
  Zap,
  CalendarDays,
  CheckCircle2,
  Play,
  ArrowRight,
  Timer,
  LetterText,
  Pill,
  FlaskConical,
  Target,
  Headphones,
  Wrench,
  ImageIcon,
  ListMusic,
  Mic,
  Heart,
  ShieldCheck,
  Layers,
  Maximize2,
  Stethoscope,
  Sparkles,
} from 'lucide-react'
import Image from 'next/image'

// ==================== FEATURE CARD DATA ====================

const audioReviewerCategories = ['BLS', 'Assessment', 'Simulation', 'Safety', 'First Aid']
const audioReviewerIcons = [Heart, ClipboardCheck, Mic, ShieldCheck, Heart]

function AudioReviewerFeatureCard({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-purple-700 dark:from-rose-700 dark:via-pink-800 dark:to-purple-900 p-5 text-white text-left shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] w-full"
    >
      {/* Decorative elements */}
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-white/5 pointer-events-none" />
      <div className="absolute top-1/2 -right-4 -translate-y-1/2 w-20 h-20 rounded-xl bg-white/5 rotate-12 pointer-events-none" />

      {/* Floating audio bars decoration */}
      <div className="absolute bottom-4 right-4 flex items-end gap-[3px] h-12 opacity-20 pointer-events-none">
        {[60, 100, 40, 80, 55, 90, 35, 70].map((h, i) => (
          <div
            key={i}
            className="w-[3px] rounded-full bg-white"
            style={{ height: `${h}%`, animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 shadow-sm group-hover:bg-white/30 transition-colors">
          <Headphones className="w-6 h-6" />
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold mb-1">{t('home.audioReviewer')}</h3>
        <p className="text-[12px] text-white/70 leading-relaxed mb-3 line-clamp-2">
          {t('home.audioReviewerDesc')}
        </p>

        {/* Stats badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            <ListMusic className="w-3 h-3" /> 9 {t('home.tracks')}
          </Badge>
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            6 {t('home.categories')}
          </Badge>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-1 mb-3">
          {audioReviewerCategories.map((cat, i) => {
            const CatIcon = audioReviewerIcons[i]
            return (
              <span key={cat} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[10px] text-white/80 font-medium">
                <CatIcon className="w-2.5 h-2.5" />
                {cat}
              </span>
            )
          })}
        </div>

        {/* CTA */}
        <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:gap-2.5 transition-all">
          <Play className="w-4 h-4" />
          {t('home.startListening')}
          <ArrowRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </button>
  )
}

// Equipment preview images (first 4)
const equipmentPreviewImages = [
  '/equipment/equipment_p1_img1.png',
  '/equipment/equipment_p2_img1.png',
  '/equipment/equipment_p3_img1.png',
  '/equipment/equipment_p4_img1.png',
]

function EquipmentGalleryFeatureCard({ onClick, reviewedCount }: { onClick: () => void; reviewedCount: number }) {
  const { t } = useTranslation()
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-600 to-cyan-700 dark:from-teal-700 dark:via-emerald-800 dark:to-cyan-900 p-5 text-white text-left shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] w-full"
    >
      {/* Decorative elements */}
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5 pointer-events-none" />

      <div className="relative z-10">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 shadow-sm group-hover:bg-white/30 transition-colors">
          <Wrench className="w-6 h-6" />
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold mb-1">{t('home.equipmentGallery')}</h3>
        <p className="text-[12px] text-white/70 leading-relaxed mb-3 line-clamp-2">
          {t('home.equipmentGalleryDesc')}
        </p>

        {/* Stats badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            <Layers className="w-3 h-3" /> 15 {t('home.items')}
          </Badge>
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            9 {t('home.equipCategories')}
          </Badge>
          {reviewedCount > 0 && (
            <Badge className="text-[10px] bg-emerald-400/30 text-emerald-100 border-0 gap-1 font-medium">
              <CheckCircle2 className="w-3 h-3" /> {reviewedCount} {t('home.reviewed')}
            </Badge>
          )}
        </div>

        {/* Preview images grid */}
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {equipmentPreviewImages.map((src, i) => (
            <div key={i} className="aspect-square rounded-lg overflow-hidden bg-white/10 border border-white/10">
              <Image
                src={src}
                alt={`Equipment ${i + 1}`}
                width={60}
                height={60}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                unoptimized
              />
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:gap-2.5 transition-all">
          <Maximize2 className="w-4 h-4" />
          {t('home.exploreEquipment')}
          <ArrowRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </button>
  )
}

// Infographic preview images (first 3)
const infographicPreviewImages = [
  '/infographics/aha_2025_cpr_flowchart_1.jpg',
  '/infographics/chain_of_survival_infographic_1.jpg',
  '/infographics/start_triage_flowchart_1.jpg',
]

function InfographicGalleryFeatureCard({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation()
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 via-orange-600 to-red-600 dark:from-amber-700 dark:via-orange-800 dark:to-red-800 p-5 text-white text-left shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] w-full"
    >
      {/* Decorative elements */}
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-white/5 pointer-events-none" />

      <div className="relative z-10">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 shadow-sm group-hover:bg-white/30 transition-colors">
          <ImageIcon className="w-6 h-6" />
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold mb-1">{t('home.infographicGallery')}</h3>
        <p className="text-[12px] text-white/70 leading-relaxed mb-3 line-clamp-2">
          {t('home.infographicGalleryDesc')}
        </p>

        {/* Stats badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            <ImageIcon className="w-3 h-3" /> 15 {t('home.infographics')}
          </Badge>
          <Badge className="text-[10px] bg-white/20 text-white border-0 gap-1 font-medium">
            8 {t('home.categories')}
          </Badge>
        </div>

        {/* Preview images with tilt effect */}
        <div className="flex gap-2 mb-3 -space-x-1">
          {infographicPreviewImages.map((src, i) => (
            <div
              key={i}
              className={cn(
                'w-16 h-20 rounded-lg overflow-hidden border-2 border-white/20 shadow-md flex-shrink-0',
                i === 0 && '-rotate-3 group-hover:rotate-0 transition-transform duration-300',
                i === 1 && 'translate-y-1 rotate-2 group-hover:rotate-0 transition-transform duration-300',
                i === 2 && '-rotate-2 translate-y-2 group-hover:rotate-0 transition-transform duration-300',
              )}
            >
              <Image
                src={src}
                alt={`Infographic ${i + 1}`}
                width={64}
                height={80}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                unoptimized
              />
            </div>
          ))}
          {/* More indicator */}
          <div className="w-10 h-20 rounded-lg bg-white/15 border-2 border-white/20 flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
            <span className="text-xs font-bold text-white/80">+12</span>
          </div>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-1.5 text-sm font-semibold text-white group-hover:gap-2.5 transition-all">
          <Maximize2 className="w-4 h-4" />
          {t('home.viewInfographics')}
          <ArrowRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </button>
  )
}

// ==================== MAIN DASHBOARD ====================

export function HomeDashboard() {
  const {
    progress,
    setActiveSection,
    setActiveSubSection,
    setSidebarOpen,
  } = useAppStore()

  const { t } = useTranslation()

  // Use mounted state to avoid hydration mismatch from Date-dependent values
  const [mounted, setMounted] = React.useState(false)
  const [currentHour, setCurrentHour] = React.useState(12)
  const [todayStr, setTodayStr] = React.useState('')

  React.useEffect(() => {
    setCurrentHour(new Date().getHours())
    setTodayStr(new Date().toISOString().split('T')[0])
    setMounted(true)
  }, [])

  // Time-based greeting (safe for SSR)
  const hour = mounted ? currentHour : 12
  const greetingKey = hour < 12 ? 'home.goodMorning' : hour < 17 ? 'home.goodAfternoon' : 'home.goodEvening'
  const greeting = `${t(greetingKey)}, ${t('home.greeting')}!`

  // Level / XP info
  const level = getLevelFromXp(progress.xp)
  const xpInfo = getXpForNextLevel(progress.xp)

  // Stats
  const topicsRead = progress.readTopics.length
  const totalTopics = roadmapTopics.length
  const quizzesTaken = progress.quizScores.length
  const streak = progress.streak
  const badgesEarned = progress.badges.length
  const totalBadges = BADGE_DEFINITIONS.length
  const equipmentReviewed = progress.equipmentReviewed?.length || 0

  // Daily challenge check (safe for SSR)
  const challengeDoneToday = mounted && todayStr ? progress.dailyChallengeCompleted?.startsWith(todayStr) : false

  // Last viewed topic
  const lastViewedTopic = progress.lastViewedTopic
  const lastTopic = lastViewedTopic ? roadmapTopics.find((tp) => tp.id === lastViewedTopic) : null

  const navigateTo = (section: 'roadmap' | 'study' | 'visual' | 'assessment' | 'settings' | 'admin', sub = '') => {
    setActiveSection(section)
    if (sub) setActiveSubSection(sub)
    setSidebarOpen(false)
  }

  // Quick action items
  const quickActions = [
    {
      icon: <FlaskConical className="w-5 h-5" />,
      label: t('home.startQuiz'),
      section: 'assessment' as const,
      sub: 'quiz',
      bg: 'bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400',
      hover: 'hover:bg-teal-100 dark:hover:bg-teal-950/60',
    },
    {
      icon: <Timer className="w-5 h-5" />,
      label: t('home.focusTimer'),
      section: 'settings' as const,
      sub: '',
      bg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400',
      hover: 'hover:bg-amber-100 dark:hover:bg-amber-950/60',
    },
    {
      icon: <LetterText className="w-5 h-5" />,
      label: t('home.acronyms'),
      section: 'study' as const,
      sub: 'acronyms',
      bg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
      hover: 'hover:bg-rose-100 dark:hover:bg-rose-950/60',
    },
    {
      icon: <Pill className="w-5 h-5" />,
      label: t('home.drugReference'),
      section: 'study' as const,
      sub: 'drugs',
      bg: 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400',
      hover: 'hover:bg-cyan-100 dark:hover:bg-cyan-950/60',
    },
    {
      icon: <Target className="w-5 h-5" />,
      label: t('home.startChallenge'),
      section: 'assessment' as const,
      sub: 'daily-challenge',
      bg: 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400',
      hover: 'hover:bg-orange-100 dark:hover:bg-orange-950/60',
    },
  ]

  // Stat cards
  const statCards = [
    {
      value: `${topicsRead}/${totalTopics}`,
      label: t('home.topicsRead'),
      icon: <BookOpen className="w-5 h-5" />,
      bg: 'bg-teal-500',
      ring: 'ring-teal-100 dark:ring-teal-900/50',
    },
    {
      value: quizzesTaken.toString(),
      label: t('home.quizzesTaken'),
      icon: <ClipboardCheck className="w-5 h-5" />,
      bg: 'bg-slate-700',
      ring: 'ring-slate-200 dark:ring-slate-800/50',
    },
    {
      value: streak.toString(),
      label: t('home.studyStreak'),
      icon: <Flame className="w-5 h-5" />,
      bg: 'bg-orange-500',
      ring: 'ring-orange-100 dark:ring-orange-900/50',
    },
    {
      value: `${badgesEarned}/${totalBadges}`,
      label: t('home.badgesEarned'),
      icon: <Trophy className="w-5 h-5" />,
      bg: 'bg-amber-500',
      ring: 'ring-amber-100 dark:ring-amber-900/50',
    },
  ]

  return (
    <div className="space-y-5">
      {/* ─── Welcome Card ─── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 dark:from-emerald-800 dark:via-teal-800 dark:to-emerald-900 p-5 md:p-6 text-white shadow-lg">
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-emerald-100 text-sm font-medium">{t(greetingKey)}</p>
              <h2 className="text-xl md:text-2xl font-bold mt-0.5 text-white">
                {t('home.greeting')}
              </h2>
              {/* Level & XP Progress */}
              <div className="mt-3 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-sm font-bold backdrop-blur-sm">
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  Level {level}
                </span>
                {streak > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/30 text-sm font-bold backdrop-blur-sm">
                    <Flame className="w-3.5 h-3.5 text-orange-300" />
                    {streak} {t('home.daysStreak')}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-emerald-100 mb-1.5">
              <span>{xpInfo.current} XP</span>
              <span>{xpInfo.needed} XP {t('other.toNext')}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-400 transition-all duration-700 ease-out"
                style={{ width: `${xpInfo.progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Quick Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((stat) => (
          <Card key={stat.label} className="py-4 px-4 gap-3 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm', stat.bg)}>
                {stat.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg md:text-xl font-bold text-foreground tabular-nums">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground font-medium truncate">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* ─── Main Features Section ─── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-foreground">{t('home.mainFeatures')}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <AudioReviewerFeatureCard onClick={() => navigateTo('study', 'audio-reviewer')} />
          <EquipmentGalleryFeatureCard
            onClick={() => navigateTo('visual', 'equipment')}
            reviewedCount={equipmentReviewed}
          />
          <InfographicGalleryFeatureCard onClick={() => navigateTo('visual', 'infographics')} />
        </div>
      </div>

      {/* ─── Daily Challenge Banner ─── */}
      <Card className="overflow-hidden border-0 shadow-sm">
        <div className={cn(
          'p-4 md:p-5',
          challengeDoneToday
            ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30'
            : 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30'
        )}>
          <div className="flex items-center gap-3 flex-wrap">
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
              challengeDoneToday
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400'
                : 'bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400'
            )}>
              {challengeDoneToday ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <CalendarDays className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-foreground">
                {challengeDoneToday ? t('home.challengeDone') : t('home.dailyChallenge')}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                {!challengeDoneToday && (
                  <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/40 px-2 py-0.5 rounded-full">
                    +50 XP
                  </span>
                )}
                {challengeDoneToday && progress.dailyChallengeStreak > 0 && (
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    {progress.dailyChallengeStreak} {t('home.challengeStreak')}
                  </span>
                )}
              </div>
            </div>
            {!challengeDoneToday && (
              <button
                onClick={() => navigateTo('assessment', 'daily-challenge')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors shadow-sm"
              >
                {t('home.startChallenge')}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* ─── Quick Actions Grid ─── */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">{t('home.quickActions')}</h3>
        <div className="grid grid-cols-3 gap-2.5">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigateTo(action.section, action.sub)}
              className={cn(
                'flex flex-col items-center gap-2 p-3 md:p-4 rounded-xl transition-all duration-200 border border-border/50 hover:border-border hover:shadow-md active:scale-[0.97]',
                action.bg,
                action.hover,
              )}
            >
              {action.icon}
              <span className="text-[11px] md:text-xs font-semibold text-foreground text-center leading-tight">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ─── Continue Learning ─── */}
      {lastTopic && (
        <Card className="overflow-hidden border-0 shadow-sm">
          <div className="p-4 md:p-5 bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-950/30 dark:to-emerald-950/30">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 flex items-center justify-center flex-shrink-0">
                  <Play className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground font-medium">{t('home.continueLearning')}</p>
                  <p className="text-sm font-semibold text-foreground truncate">{lastTopic.title}</p>
                </div>
              </div>
              <button
                onClick={() => navigateTo('roadmap', lastTopic.id)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors shadow-sm flex-shrink-0"
              >
                {t('home.resumeLesson')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
