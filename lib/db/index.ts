import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'
import * as relations from './relations'

type DbType = ReturnType<typeof createDb>

function createDb() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  const sql = neon(url)
  return drizzle(sql, { schema: { ...schema, ...relations } })
}

let _db: DbType | undefined

export function getDatabase(): DbType {
  if (!_db) _db = createDb()
  return _db
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db: DbType = new Proxy({} as DbType, {
  get(_target, prop) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (getDatabase() as any)[prop]
  },
})

export * from './schema'
