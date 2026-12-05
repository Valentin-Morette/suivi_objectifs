import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from './pool.js'

export interface GameRow {
  id: number
  name: string
  platform: string
  completion: string
}

export async function findAllGames(): Promise<GameRow[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, name, platform, completion
     FROM games
     ORDER BY platform ASC,
              CASE completion WHEN 'full' THEN 0 ELSE 1 END,
              name ASC`,
  )
  return rows as GameRow[]
}

export async function createGame(input: {
  name: string
  platform: string
  completion: string
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO games (name, platform, completion) VALUES (?, ?, ?)`,
    [input.name, input.platform, input.completion],
  )
  return result.insertId
}

export async function deleteGame(id: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `DELETE FROM games WHERE id = ?`,
    [id],
  )
  return result.affectedRows > 0
}
