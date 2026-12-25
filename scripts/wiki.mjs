// Reads the notes in vault/wiki/. Shared by build-index.mjs and recall.mjs.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_SUMMARY = 200

export const wikiDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'vault', 'wiki')

const shorten = (text) =>
  text.length > MAX_SUMMARY ? `${text.slice(0, MAX_SUMMARY - 1).trimEnd()}…` : text

function readNote(file) {
  const name = file.slice(0, -3)
  const text = readFileSync(join(wikiDir, file), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^---\n[\s\S]*?\n---(\n|$)/, '') // frontmatter
  const title = text.match(/^# +(.+)$/m)?.[1].trim() ?? name
  const summary = text
    .split(/\n\s*\n|\n(?=#)|(?<=^#.*)\n/m)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith('#'))
  return { name, title, summary: summary ? shorten(summary.replace(/\s+/g, ' ')) : '', text }
}

/** Every wiki note except the generated index, sorted by file name. */
export const readNotes = () =>
  readdirSync(wikiDir)
    .filter((file) => file.endsWith('.md') && file !== 'index.md')
    .sort()
    .map(readNote)

/** The one-line form used in the index and in search results. */
export const toLine = ({ name, title, summary }) =>
  `- [[${name}]]: ${title}${summary ? `. ${summary}` : ''}`
