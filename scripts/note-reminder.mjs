// Asks Claude to check for something worth saving after several messages without a new note.
// Run by the UserPromptSubmit hook in .claude/settings.json; what is printed here is added to
// Claude's context. It never blocks and never asks for a note: saving nothing is a fine outcome.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { sessionState } from './session-state.mjs'
import { wikiDir } from './wiki.mjs'

const MESSAGES_WITHOUT_NOTE = 8

const vault = dirname(wikiDir)
const generatedIndex = join(wikiDir, 'index.md')

/** The latest change in a folder. Folders count too: they change when a note is moved. */
function lastChange(folder) {
  let latest = statSync(folder).mtimeMs
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    if (entry.name.startsWith('.') || path === generatedIndex) continue
    latest = Math.max(latest, entry.isDirectory() ? lastChange(path) : statSync(path).mtimeMs)
  }
  return latest
}

const { prompt = '', session_id: session = '' } = JSON.parse(readFileSync(0, 'utf8'))

if (session && prompt.trim() && !prompt.trim().startsWith('/')) {
  const counter = sessionState(session, 'reminder')
  const last = counter.read()
  const changedAt = lastChange(vault)
  let count = last?.changedAt === changedAt ? last.count + 1 : 0
  if (count >= MESSAGES_WITHOUT_NOTE) {
    count = 0
    console.log(
      'Silent check: do the "Taking notes" rules in AGENTS.md call for saving anything from ' +
        'the recent messages? Follow only those rules; this check adds none and does not ask ' +
        'for a note. If they call for nothing, save nothing. Do not mention this check.',
    )
  }
  counter.write({ count, changedAt })
}
