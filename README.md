# Second Brain

A small, plain-Markdown memory for Claude Code. Claude takes the notes while you talk
and reads them back in the next session. You only talk; Claude decides what to save and keeps
it organised. The only code is a few small scripts, run by
hooks: they keep the list of notes up to date, point Claude to notes related to your message,
save loose ends when a long conversation is compacted, and sync your notes with your private
Git repository.

This repository is an empty starting point. Make your own copy and it becomes yours: your
notes are saved, versioned and backed up in your copy.

## Start

1. Make your own **private** repository from this one: on GitHub, "Use this template" if
   the button is there, otherwise clone it and push it to a new private repository. Do not
   use a fork: a fork of a public repository is public too.
2. Clone your repository, open the folder in Claude Code and say hello.

On the first run Claude asks how to address you. Requires Claude Code 2.1.277 or later,
which reads `AGENTS.md`, and [Node.js](https://nodejs.org) 18 or later for the scripts. There
must be no `CLAUDE.md` in this folder or above it (your own `~/.claude/CLAUDE.md` is fine).

## See your notes

Open `page/index.html` in a browser: your notes on a 3D brain, with the links between them, search, open topics, the last
session and the journal. It needs no server and no internet, and only shows the notes; to change
one, tell Claude. The page fills itself the first time Claude Code opens this folder and is
refreshed after every reply.

## Automatic sync

**If your copy is connected to a private repository, your notes are sent there by themselves.**

- New notes are committed and pushed after each reply. Only `vault/`: changes to anything else
  are yours to commit.
- Notes from your other computers are pulled when a session opens, and in a session left open
  when you write and an hour has passed.
- When a note changed on two computers, both texts are kept and Claude tidies up.
- Nothing is sent when the repository is public, when that cannot be ruled out, or when a note
  seems to hold a password or key. You see a line starting with `sync:` instead.
- Without a repository or a remote, nothing happens and your notes stay on your computer.

It works with GitHub, GitLab, Bitbucket and other hosts that serve Git over HTTPS. Azure DevOps
does not tell strangers whether a repository is public, so nothing is sent there. Git must
already be able to push without asking for a password. To turn sync off, remove the
`sync.mjs` hooks from `.claude/settings.json`.

## Layout

| Path | Contents |
| --- | --- |
| `AGENTS.md` | The rules Claude follows |
| `vault/wiki/` | Topic notes Claude writes |
| `vault/memory/` | Your profile, open topics and last session |
| `vault/journal/` | One file per day |
| `vault/archive/` | Wiki notes no longer needed |
| `vault/wiki/index.md` | List of the wiki notes, generated |
| `page/index.html` | A page to browse the notes; reads `notes-data.js` beside it, a generated copy that stays out of Git |
| `scripts/build-index.mjs` | Builds that list; run by the hooks in `.claude/settings.json` |
| `scripts/build-page.mjs` | Builds the copy for the page; run by `build-index.mjs` |
| `scripts/recall.mjs` | Finds notes related to your message by word matching, without a model call; each note once until the conversation is compacted |
| `scripts/stop-words.mjs` | Turkish and English filler words that search ignores; add your language here |
| `scripts/wiki.mjs`, `scripts/session-state.mjs` | Shared by the other scripts: reading the notes, small per-session values in the temp folder |
| `scripts/note-reminder.mjs` | After 8 messages without a new note, asks Claude to check if anything is worth saving |
| `scripts/sync.mjs` | Pulls and pushes the notes; `visibility.mjs` and `secrets.mjs` hold its two checks |
| `scripts/compact-notes.mjs` | Carries unsaved notes through compaction; run by the same hooks |

You can also open `vault/` in Obsidian.
