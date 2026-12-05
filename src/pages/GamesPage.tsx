import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'
import { deleteGame } from '../api/games'
import {
  COMPLETION_CONFIG,
  PLATFORM_CONFIG,
  PLATFORM_ORDER,
  type GamePlatform,
} from '../data/platformConfig'
import { useGames } from '../hooks/useGames'
import type { Game } from '../types/game'

function compareGames(a: Game, b: Game): number {
  if (a.completion !== b.completion) {
    return a.completion === 'full' ? -1 : 1
  }
  return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
}

function groupByPlatform(games: Game[]): { platform: GamePlatform; games: Game[] }[] {
  const map = new Map<GamePlatform, Game[]>()
  for (const game of games) {
    const list = map.get(game.platform) ?? []
    list.push(game)
    map.set(game.platform, list)
  }

  return PLATFORM_ORDER.filter((p) => map.has(p)).map((platform) => ({
    platform,
    games: [...map.get(platform)!].sort(compareGames),
  }))
}

export function GamesPage() {
  const { games, loading, error, reload } = useGames()
  const groups = groupByPlatform(games)

  async function handleDelete(id: number) {
    if (!window.confirm('Supprimer ce jeu ?')) return
    try {
      await deleteGame(id)
      reload()
    } catch (e) {
      window.alert(e instanceof ApiError ? e.message : 'Suppression impossible')
    }
  }

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 text-left">
        <div>
          <h1
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Jeux terminés
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Liste par console · {games.length} jeu{games.length > 1 ? 'x' : ''}
          </p>
        </div>
        <Link
          to="/jeux/ajouter"
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-950/50 transition hover:bg-indigo-500"
        >
          + Ajouter un jeu
        </Link>
      </header>

      {loading && (
        <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-zinc-400">
          Chargement…
        </p>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-left">
          <p className="font-medium text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => void reload()}
            className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15"
          >
            Réessayer
          </button>
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <p className="rounded-xl border border-white/10 bg-white/5 p-6 text-zinc-400">
          Aucun jeu terminé pour le moment.
        </p>
      )}

      {!loading && !error && groups.length > 0 && (
        <div className="space-y-6">
          {groups.map(({ platform, games: platformGames }) => {
            const cfg = PLATFORM_CONFIG[platform]
            return (
              <section key={platform} className="text-left">
                <div className="mb-2 flex items-baseline gap-2">
                  <h2 className={`font-display text-base font-semibold ${cfg.text}`}>
                    {cfg.label}
                  </h2>
                  <span className="text-xs text-zinc-500">{platformGames.length}</span>
                </div>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {platformGames.map((game) => {
                    const completion = COMPLETION_CONFIG[game.completion]
                    return (
                      <li
                        key={game.id}
                        className="group flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm text-zinc-100">
                          {game.name}
                        </span>
                        <span
                          className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none ${completion.bg} ${completion.border} ${completion.text}`}
                        >
                          {completion.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDelete(game.id)}
                          className="shrink-0 text-zinc-600 opacity-0 transition group-hover:opacity-100 hover:text-red-300"
                          aria-label={`Supprimer ${game.name}`}
                        >
                          ×
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}
