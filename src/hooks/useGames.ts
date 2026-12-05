import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { fetchGames } from '../api/games'
import type { Game } from '../types/game'

interface UseGamesResult {
  games: Game[]
  loading: boolean
  error: string | null
  reload: () => void
}

export function useGames(): UseGamesResult {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setGames(await fetchGames())
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
      } else {
        setError('Impossible de charger les jeux')
      }
      setGames([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return { games, loading, error, reload: load }
}
