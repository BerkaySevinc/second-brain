// Copies every note into page/notes-data.js, so that page/index.html can show them when it is opened
// from disk (a page opened that way may load a script, but not read other files).
// Run by build-index.mjs. The copy stays on this computer: it is in .gitignore.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { wikiDir } from './wiki.mjs'

const vault = join(wikiDir, '..')
const dataFile = join(vault, '..', 'page', 'notes-data.js')

function readFolder(folder) {
  const path = join(vault, folder)
  if (!existsSync(path)) return []
  return readdirSync(path)
    .filter((file) => file.endsWith('.md') && !(folder === 'wiki' && file === 'index.md'))
    .sort()
    .map((file) => ({
      folder,
      name: file.slice(0, -3),
      text: readFileSync(join(path, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'),
    }))
}

const notes = ['wiki', 'memory', 'journal', 'archive'].flatMap(readFolder)
const data = `showNotes(${JSON.stringify(notes)})\n`
if (!existsSync(dataFile) || readFileSync(dataFile, 'utf8') !== data) writeFileSync(dataFile, data)
