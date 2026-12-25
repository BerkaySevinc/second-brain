// A small value kept per session and per use, in the system's temp folder: never in the
// repository. Losing it is harmless. Claude Code gives every conversation its own session id:
// a resumed one keeps it, a new one and one after /clear get another.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { wikiDir } from './wiki.mjs'

const PREFIX = 'second-brain-'
const KEEP_MS = 30 * 24 * 60 * 60 * 1000

function removeOld() {
  for (const name of readdirSync(tmpdir())) {
    if (!name.startsWith(PREFIX) || !name.endsWith('.json')) continue
    const path = join(tmpdir(), name)
    try {
      if (Date.now() - statSync(path).mtimeMs > KEEP_MS) rmSync(path)
    } catch {
      // another session removed it first
    }
  }
}

export function sessionState(session, use) {
  const key = createHash('sha256').update(`${wikiDir}\n${session}`).digest('hex').slice(0, 16)
  const file = join(tmpdir(), `${PREFIX}${use}-${key}.json`)
  return {
    /** The saved value, or null. */
    read() {
      try {
        return JSON.parse(readFileSync(file, 'utf8'))
      } catch {
        removeOld() // nothing saved yet: once per session is often enough
        return null
      }
    },
    write: (value) => writeFileSync(file, JSON.stringify(value)),
    clear: () => rmSync(file, { force: true }),
  }
}
