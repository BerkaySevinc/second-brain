// Finds the wiki notes related to the message the user just sent.
// Run by the UserPromptSubmit hook in .claude/settings.json: Claude Code passes the message as
// JSON on stdin, adds the matching notes to Claude's context and shows their titles to the user.
// Prints nothing without a good match. Plain word matching: no model call, no index file.
//
// A note is given once per session. After a compaction Claude may no longer have it, so a
// SessionStart hook runs `recall.mjs forget`.
//
// 1. Common words (stop-words.mjs) are ignored.
// 2. A word counts more the fewer notes it appears in, and more in a title, a summary or
//    a subheading than in the text.
// 3. A note needs two matching words, or one in its title. One word in a subheading is enough
//    when it is all the message is about and no other note has it.
import { readFileSync } from 'node:fs'
import { sessionState } from './session-state.mjs'
import { isStopWord } from './stop-words.mjs'
import { readNotes, toLine } from './wiki.mjs'

const MAX_RESULTS = 3
const MIN_WORD = 3
// Words of the same stem: "kahve" and "kahvede", "note" and "notes".
const MIN_STEM = 4
const MAX_SUFFIX = 6
const WEIGHT = { title: 3, heading: 2, summary: 2, text: 1 }

/** Lower case without accents, so "İkinci", "ikinci" and "IKINCI" are the same word. */
const fold = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ı/g, 'i')

const words = (text) => [
  ...new Set(
    fold(text.replace(/(?<=\p{L})['’]\p{L}+/gu, '')) // endings after an apostrophe: hook'ları
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter((word) => word.length >= MIN_WORD && !isStopWord(word)),
  ),
]

function sameStem(a, b) {
  if (a === b) return true
  const [short, long] = a.length <= b.length ? [a, b] : [b, a]
  return (
    short.length >= MIN_STEM && long.length - short.length <= MAX_SUFFIX && long.startsWith(short)
  )
}

function search(message, notes) {
  const wanted = words(message)
  const indexed = notes.map((note) => ({
    note,
    title: words(`${note.title} ${note.name}`),
    summary: words(note.summary),
    heading: words((note.text.match(/^##+ .+$/gm) ?? []).join(' ')),
    text: words(note.text),
  }))
  const matches = indexed.map((entry) => {
    const found = new Map()
    for (const word of wanted) {
      const field = ['title', 'heading', 'summary', 'text'].find((name) =>
        entry[name].some((other) => sameStem(word, other)),
      )
      if (field) found.set(word, field)
    }
    return { note: entry.note, found }
  })
  const countOf = (word) => matches.filter(({ found }) => found.has(word)).length
  const rarity = (word) => {
    const count = countOf(word)
    // A word in more than half of the notes says nothing, once there are enough to tell.
    if (notes.length >= 6 && count > notes.length / 2) return 0
    return Math.log(1 + notes.length / count)
  }
  const ranked = matches
    .map(({ note, found }) => {
      const useful = [...found].filter(([word]) => rarity(word) > 0)
      return {
        note,
        // A single word is mostly too weak: "Decisions" is a subheading of many notes.
        isGood:
          useful.length >= 2 ||
          useful.some(
            ([word, field]) =>
              field === 'title' ||
              (field === 'heading' && wanted.length === 1 && countOf(word) === 1),
          ),
        score: useful.reduce((sum, [word, field]) => sum + rarity(word) * WEIGHT[field], 0),
      }
    })
    .filter(({ isGood }) => isGood)
    .sort((a, b) => b.score - a.score)
  // Drop notes far behind the best one.
  return ranked
    .filter(({ score }) => score >= ranked[0].score / 2)
    .slice(0, MAX_RESULTS)
    .map(({ note }) => note)
}

const { prompt = '', session_id: session = '' } = JSON.parse(readFileSync(0, 'utf8'))
const given = sessionState(session, 'recall')
// Text the app adds around a message, for example on a voice call.
const message = prompt.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, ' ').trim()

if (process.argv[2] === 'forget') {
  given.clear()
} else if (message && !message.startsWith('/')) {
  // Whole lines, so a note whose title or summary changed is given again.
  const before = new Set(given.read())
  const results = search(message, readNotes()).filter((note) => !before.has(toLine(note)))
  if (results.length) {
    if (session) given.write([...before, ...results.map(toLine)])
    console.log(
      JSON.stringify({
        // Shown to the user only. No label to translate: just "wiki" and the note titles.
        systemMessage: `wiki: ${results.map(({ title }) => title).join(', ')}`,
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext:
            'Notes in vault/wiki/ that may relate to this message, found by matching words. ' +
            'Open one only if it helps; ignore them otherwise.\n' +
            results.map(toLine).join('\n'),
        },
      }),
    )
  }
}
