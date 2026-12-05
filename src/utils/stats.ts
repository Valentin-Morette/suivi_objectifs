import { ACTIVITY_CONFIG, KM_ACTIVITIES } from '../data/activityConfig'
import type { ActivityType, Session } from '../types/goal'
import {
  endOfWeek,
  formatWeekLabel,
  parseDate,
  startOfWeek,
  weekKey,
} from './week'

/** Extrait les km d'une note : "5,5km", "5.5 km", "3,94km"… */
export function parseKmFromNote(note?: string): number | null {
  if (!note) return null
  const match = note.match(/(\d+(?:[.,]\d+)?)\s*km/i)
  if (!match) return null
  const value = Number.parseFloat(match[1].replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

export function formatKm(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return `${rounded.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} km`
}

export interface ActivityKmStats {
  total: number
  fromNotes: number
}

export interface GlobalStats {
  totalSessions: number
  statsSince: string | null
  statsSinceLabel: string | null
  byActivity: Record<ActivityType, number>
  kmByActivity: Partial<Record<ActivityType, ActivityKmStats>>
}

export function buildGlobalStats(sessions: Session[]): GlobalStats {
  const byActivity = Object.fromEntries(
    (Object.keys(ACTIVITY_CONFIG) as ActivityType[]).map((k) => [k, 0]),
  ) as Record<ActivityType, number>

  const kmByActivity: Partial<Record<ActivityType, ActivityKmStats>> = {}
  for (const key of KM_ACTIVITIES) {
    kmByActivity[key] = { total: 0, fromNotes: 0 }
  }

  for (const session of sessions) {
    byActivity[session.activity]++
    if (KM_ACTIVITIES.includes(session.activity)) {
      const km = parseKmFromNote(session.note)
      if (km !== null) {
        const bucket = kmByActivity[session.activity]!
        bucket.total += km
        bucket.fromNotes++
      }
    }
  }

  const sorted = [...sessions].sort((a, b) => a.date.localeCompare(b.date))
  const statsSince = sorted[0]?.date ?? null
  const statsSinceLabel = statsSince
    ? parseDate(statsSince).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null

  return {
    totalSessions: sessions.length,
    statsSince,
    statsSinceLabel,
    byActivity,
    kmByActivity,
  }
}

export interface WeeklyKmPoint {
  weekKey: string
  weekStart: Date
  label: string
  shortLabel: string
  km: number
}

/** Volume km par semaine (lun–dim) pour une activité, semaines vides incluses. */
export function buildWeeklyActivityKm(
  sessions: Session[],
  activity: ActivityType,
  referenceDate: Date = new Date(),
): WeeklyKmPoint[] {
  const relevant = sessions.filter((s) => s.activity === activity)
  if (relevant.length === 0) return []

  const kmByWeek = new Map<string, number>()
  let earliest = parseDate(relevant[0].date)

  for (const session of relevant) {
    const date = parseDate(session.date)
    if (date < earliest) earliest = date
    const key = weekKey(date)
    const km = parseKmFromNote(session.note) ?? 0
    kmByWeek.set(key, (kmByWeek.get(key) ?? 0) + km)
  }

  const points: WeeklyKmPoint[] = []
  let cursor = startOfWeek(earliest)
  const last = startOfWeek(referenceDate)

  while (cursor.getTime() <= last.getTime()) {
    const key = weekKey(cursor)
    const weekEnd = endOfWeek(cursor)
    points.push({
      weekKey: key,
      weekStart: new Date(cursor),
      label: formatWeekLabel(cursor, weekEnd),
      shortLabel: cursor.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
      }),
      km: Math.round((kmByWeek.get(key) ?? 0) * 100) / 100,
    })
    cursor = new Date(cursor)
    cursor.setDate(cursor.getDate() + 7)
  }

  return points
}
