import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { createGame } from '../api/games'
import {
  COMPLETION_CONFIG,
  PLATFORM_CONFIG,
  PLATFORM_ORDER,
  type GameCompletion,
  type GamePlatform,
} from '../data/platformConfig'

const inputClass =
  'mt-2 w-full rounded-lg border border-white/10 bg-[#0c0f14] px-3 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30'

export function AddGamePage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [platform, setPlatform] = useState<GamePlatform>('pc')
  const [completion, setCompletion] = useState<GameCompletion>('any')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(false)

    if (!name.trim()) {
      setError('Indique le nom du jeu')
      setSubmitting(false)
      return
    }

    try {
      await createGame({ name: name.trim(), platform, completion })
      setSuccess(true)
      setTimeout(() => navigate('/jeux'), 1000)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Impossible d’enregistrer le jeu')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="mb-8 text-left">
        <h1
          className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Ajouter un jeu
        </h1>
        <p className="mt-2 text-sm text-zinc-400">Nom, support et completion</p>
      </header>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-6 rounded-xl border border-white/8 bg-white/[0.02] p-5 text-left sm:p-6"
      >
        <div>
          <label htmlFor="game-name" className="text-sm font-medium text-zinc-300">
            Nom du jeu
          </label>
          <input
            id="game-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="ex. The Legend of Zelda: Tears of the Kingdom"
            autoFocus
            required
          />
        </div>

        <div>
          <p className="text-sm font-medium text-zinc-300">Support</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PLATFORM_ORDER.map((key) => {
              const cfg = PLATFORM_CONFIG[key]
              const selected = platform === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPlatform(key)}
                  className={`rounded-lg border px-2 py-2 text-center text-xs sm:px-3 sm:text-sm transition ${
                    selected
                      ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/30'
                      : 'border-white/8 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.04]'
                  }`}
                >
                  {cfg.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-zinc-300">Completion</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(Object.keys(COMPLETION_CONFIG) as GameCompletion[]).map((key) => {
              const cfg = COMPLETION_CONFIG[key]
              const selected = completion === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCompletion(key)}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    selected
                      ? `${cfg.bg} ${cfg.border} ${cfg.text} ring-1 ring-white/10`
                      : 'border-white/8 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.04]'
                  }`}
                >
                  {cfg.label}
                </button>
              )
            })}
          </div>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-sm text-emerald-300">
            Jeu ajouté
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {submitting ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          <Link
            to="/jeux"
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
          >
            Annuler
          </Link>
        </div>
      </form>
    </>
  )
}
