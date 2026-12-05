import type { GameCompletion, GamePlatform } from '../data/platformConfig'

export interface Game {
  id: number
  name: string
  platform: GamePlatform
  completion: GameCompletion
}
