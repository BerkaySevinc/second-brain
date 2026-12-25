# Second Brain

A small, plain-Markdown memory for Claude Code. Claude takes the notes while you talk
and reads them back in the next session. You only talk; Claude decides what to save and keeps
it organised. The only code is a few small scripts, run
by hooks: they keep the list of notes up to date, point Claude to notes related to your
message, and save loose ends when a long conversation is compacted.

This repository is an empty starting point. Make your own copy and it becomes yours: your
notes are saved, versioned and backed up in your copy.

## Start

1. Make your own **private** repository from this one: on GitHub, "Use this template" if
   the button is there, otherwise clone it and push it to a new private repository. Do not
   use a fork: a fork of a public repository is public too.
2. Clone your repository, open the folder in Claude Code and say hello.

On the first run Claude asks how to address you. Requires Claude Code 2.1.277 or later,
which reads `AGENTS.md`, and [Node.js](https://nodejs.org) for the scripts. There must be no `CLAUDE.md` in this folder or above it (your own
`~/.claude/CLAUDE.md` is fine).

## Layout

| Path | Contents |
| --- | --- |
| `AGENTS.md` | The rules Claude follows |
| `vault/wiki/` | Topic notes Claude writes |
| `vault/memory/` | Your profile, open topics and last session |
| `vault/journal/` | One file per day |
| `vault/archive/` | Wiki notes no longer needed |
| `vault/wiki/index.md` | List of the wiki notes, generated |
| `scripts/build-index.mjs` | Builds that list; run by the hooks in `.claude/settings.json` |
| `scripts/recall.mjs` | Finds notes related to your message by word matching, without a model call |
| `scripts/stop-words.mjs` | Turkish and English filler words that search ignores; add your language here |
| `scripts/wiki.mjs` | Reads the wiki notes for the other scripts |
| `scripts/note-reminder.mjs` | After 8 messages without a new note, asks Claude to check if anything is worth saving |
| `scripts/compact-notes.mjs` | Carries unsaved notes through compaction; run by the same hooks |

You can also open `vault/` in Obsidian.
