// Keeps unsaved notes from being lost when Claude Code compacts a long conversation.
// Run by the hooks in .claude/settings.json; Claude Code passes on what is printed here.
//   before: PreCompact. The text becomes instructions for the compaction summary.
//           Claude cannot write files at this point, so the summary carries the notes over.
//   after:  SessionStart with source "compact". The text is added to Claude's context.
const messages = {
  before: `Add a section titled "Not saved yet" to the summary. List everything from this
conversation that the "Taking notes" rules in AGENTS.md say to save and that has not been
written to vault/ yet: decisions with their reasons, corrections, lasting facts about the
user, results, ideas, and topics that opened, changed or closed. Give each one enough detail
to write the note later. Leave out what is already saved, what those rules exclude, very
personal details the user did not ask to save, and anything they said not to save. If
nothing is left, write "none".`,
  after: `The conversation was just compacted. If the summary has a "Not saved yet" section
with items in it, save them to vault/ now, following AGENTS.md, before you continue. Check the
existing notes first so nothing is saved twice. If the section says "none" or is missing, just
continue and do not mention this message.`,
}

const message = messages[process.argv[2]]
if (!message) {
  console.error('Usage: compact-notes.mjs before|after')
  process.exit(1)
}
console.log(message)
