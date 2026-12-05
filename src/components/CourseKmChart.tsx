import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Session } from '../types/goal'
import { buildWeeklyActivityKm, formatKm, type WeeklyKmPoint } from '../utils/stats'

interface CourseKmChartProps {
  sessions: Session[]
}

function formatKmLabel(km: number): string {
  return km.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

export function CourseKmChart({ sessions }: CourseKmChartProps) {
  const points = buildWeeklyActivityKm(sessions, 'course')
  const [hovered, setHovered] = useState<WeeklyKmPoint | null>(null)
  const [dragging, setDragging] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
  })

  if (points.length === 0) return null

  // Plus récent à gauche
  const ordered = [...points].reverse()
  const maxKm = Math.max(...ordered.map((p) => p.km), 1)
  const totalKm = ordered.reduce((sum, p) => sum + p.km, 0)

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current
    if (!el) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    }
    setDragging(true)
    el.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current
    const drag = dragRef.current
    if (!el || !drag.active) return
    el.scrollLeft = drag.scrollLeft - (e.clientX - drag.startX)
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollerRef.current
    if (el?.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId)
    }
    dragRef.current.active = false
    setDragging(false)
  }

  return (
    <section className="mt-10 text-left">
      <div className="mb-4">
        <h3
          className="font-display text-xl font-semibold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Volume course à pied
        </h3>
        <p className="mt-1 text-sm text-zinc-500">
          Km par semaine · {formatKm(totalKm)} au total
          {hovered && (
            <>
              {' · '}
              <span className="text-zinc-300">{hovered.label}</span>
              <span className="text-amber-300"> · {formatKm(hovered.km)}</span>
            </>
          )}
        </p>
      </div>

      <div
        ref={scrollerRef}
        className={`overflow-x-auto rounded-xl border border-white/8 bg-white/[0.02] px-4 pb-1.5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="flex items-end gap-1.5 border-b border-white/15 sm:gap-2"
          style={{ minWidth: `${Math.max(ordered.length * 28, 280)}px` }}
          onMouseLeave={() => {
            if (!dragRef.current.active) setHovered(null)
          }}
        >
          {ordered.map((point) => {
            const heightPct = point.km > 0 ? Math.max((point.km / maxKm) * 100, 4) : 0
            const isActive = hovered?.weekKey === point.weekKey
            return (
              <div
                key={point.weekKey}
                className="flex min-w-0 flex-1 flex-col items-center gap-4"
                onMouseEnter={() => setHovered(point)}
              >
                <span className="h-4 text-[11px] tabular-nums text-zinc-400">
                  {formatKmLabel(point.km)}
                </span>
                <div className="flex h-36 w-full items-end justify-center">
                  <div
                    className={`w-full max-w-8 rounded-t-md transition-colors ${
                      point.km > 0
                        ? isActive
                          ? 'bg-amber-300'
                          : 'bg-amber-400/80'
                        : isActive
                          ? 'bg-white/15'
                          : 'bg-white/5'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    aria-label={`${point.label}: ${formatKm(point.km)}`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
