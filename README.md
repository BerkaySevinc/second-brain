# 🧠 second-brain

A zero-effort second brain run by Claude. Just talk, it takes the notes.

<img src="assets/preview.webp" width="100%" alt="A slowly turning 3D brain with sample notes on it, linked by lines"/>

---

<br>

## ✨ Features

- **You only talk**: Claude decides what to save, where it goes, and keeps it tidy
- **It remembers**: every session starts where the last one ended
- **Finds the right note**: notes related to your message are handed to Claude, without a model call
- **Syncs by itself**: notes go to your private repository after each reply
- **See it**: browse your notes on a 3D brain
- **Yours**: plain Markdown files, no dependencies, no server

<br>

---

<br>

## 🚀 Quick Start

1. Click **Use this template** and make your repository **private**.
2. Clone it and open the folder in **Claude Code**.
3. Say hello. 👋

> ⚠️ Do not fork it: a fork of a public repository is public too, and so would be your notes.

> ℹ️ Needs Claude Code 2.1.277+ and [Node.js](https://nodejs.org) 18+. There must be no `CLAUDE.md` in this folder or above it (`~/.claude/CLAUDE.md` is fine).

<br>

---

<br>

## 👀 See your notes

Open `page/index.html` in your browser. It updates after every reply.

To change a note, tell Claude. You can also open `vault/` in Obsidian.

<br>

---

<br>

## 🔄 Sync

Works with GitHub, GitLab, Bitbucket and other Git hosts, once Git can push without asking for a password.

- 🔒 **Private only**: nothing is sent if the repository is public, or might be
- 🔑 **No secrets**: nothing is sent if a note seems to hold a password or key
- 💻 **Many computers**: if a note changed on two of them, both texts are kept
- 📁 **Only your notes**: changes outside `vault/` are yours to commit

> ℹ️ If something is not sent, a line starting with `sync:` tells you why. Azure DevOps is not supported. To turn sync off, remove the `sync.mjs` hooks from `.claude/settings.json`.

<br>

---

<br>

## 📂 What's inside

| Path | What it is |
|------|------------|
| `vault/wiki/` | Notes, one per topic |
| `vault/memory/` | Your profile, open topics and last session |
| `vault/journal/` | One file per day |
| `vault/archive/` | Notes no longer needed |
| `page/` | The page that shows your notes |
| `AGENTS.md` | The rules Claude follows |
| `scripts/` | Small scripts, run by the hooks in `.claude/settings.json` |

<details>
<summary>⚙️ The scripts</summary>
<br>

| Script | What it does |
|--------|--------------|
| `build-index.mjs` | Lists the notes in `vault/wiki/index.md` |
| `build-page.mjs` | Prepares the notes for the page |
| `recall.mjs` | Finds notes related to your message |
| `stop-words.mjs` | Filler words the search ignores, in English and Turkish. Add your language here |
| `note-reminder.mjs` | Every 8 messages without a new note, asks Claude to check for something worth saving |
| `compact-notes.mjs` | Keeps unsaved notes when a long conversation is compacted |
| `sync.mjs` | Pulls and pushes the notes. `visibility.mjs` and `secrets.mjs` are its safety checks |
| `wiki.mjs`, `session-state.mjs` | Shared by the others |

</details>
