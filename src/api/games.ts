import type { Game } from '../types/game'
import type { GameCompletion, GamePlatform } from '../data/platformConfig'
import { apiDelete, apiGet, apiPost } from './client'

export function fetchGames(): Promise<Game[]> {
  return apiGet<Game[]>('/api/games')
}

export interface CreateGamePayload {
  name: string
  platform: GamePlatform
  completion: GameCompletion
}

export function createGame(payload: CreateGamePayload): Promise<Game> {
  return apiPost<Game>('/api/games', payload)
}

export function deleteGame(id: number): Promise<void> {
  return apiDelete(`/api/games/${id}`)
}
