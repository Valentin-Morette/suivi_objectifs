import { Router } from 'express'
import { createGame, deleteGame, findAllGames } from '../db/gamesRepository.js'

const PLATFORMS = [
  'pc',
  'ps5',
  'xbox_series',
  'switch',
  'ps4',
  'xbox_one',
  'wii_u',
  '3ds',
  'ps3',
  'xbox_360',
  'wii',
  'ds',
  'psp',
  'gamecube',
  'xbox',
  'ps2',
  'gba',
  'n64',
  'ps1',
  'snes',
  'gb',
  'nes',
  'autre',
] as const

const COMPLETIONS = ['any', 'full'] as const

export const gamesRouter = Router()

gamesRouter.get('/', async (_req, res, next) => {
  try {
    const games = await findAllGames()
    res.json(games)
  } catch (error) {
    next(error)
  }
})

gamesRouter.post('/', async (req, res, next) => {
  try {
    const { name, platform, completion } = req.body as {
      name?: string
      platform?: string
      completion?: string
    }

    if (!name || !name.trim()) {
      res.status(400).json({ error: 'nom requis' })
      return
    }

    if (!platform || !PLATFORMS.includes(platform as (typeof PLATFORMS)[number])) {
      res.status(400).json({ error: 'support invalide' })
      return
    }

    if (
      !completion ||
      !COMPLETIONS.includes(completion as (typeof COMPLETIONS)[number])
    ) {
      res.status(400).json({ error: 'completion invalide (any ou full)' })
      return
    }

    const id = await createGame({
      name: name.trim(),
      platform,
      completion,
    })

    res.status(201).json({
      id,
      name: name.trim(),
      platform,
      completion,
    })
  } catch (error) {
    next(error)
  }
})

gamesRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10)
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ error: 'id invalide' })
      return
    }

    const ok = await deleteGame(id)
    if (!ok) {
      res.status(404).json({ error: 'Jeu introuvable' })
      return
    }

    res.status(204).end()
  } catch (error) {
    next(error)
  }
})
