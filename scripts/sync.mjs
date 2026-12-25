// Keeps vault/ in step with the user's private Git repository. Run by the hooks in
// .claude/settings.json; no model call. Does nothing without a repository and a remote.
//   start:   a session opened. Pull, then send notes left over from last time.
//   message: the user wrote. Pull if the last pull is over an hour old.
//   stop:    Claude finished a reply. Send new notes, in the background.
//
// Notes are sent only when no password or key is found in them and the repository is
// certainly not public. Only vault/ is committed; the user's other changes are left alone.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hasSecret } from './secrets.mjs'
import { visibility } from './visibility.mjs'

const PULL_EVERY_MS = 60 * 60 * 1000
const STALE_LOCK_MS = 3 * 60 * 1000
const NOTES = 'vault'

const mode = process.argv[2]
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// The user waits for start and message, not for stop.
const deadline = Date.now() + (mode === 'stop' ? 90_000 : 10_000)
const timeLeft = () => Math.max(1, deadline - Date.now())

class Problem extends Error {}

function git(...args) {
  const result = spawnSync('git', ['-c', 'core.quotepath=off', ...args], {
    cwd: root,
    encoding: 'utf8',
    // Only the network may be cut short: a merge or commit stopped halfway leaves a mess.
    timeout: ['fetch', 'push'].includes(args[0]) ? timeLeft() : 30_000,
    windowsHide: true,
    env: {
      ...process.env,
      // Never open a sign-in window or wait for a password.
      GIT_TERMINAL_PROMPT: '0',
      GCM_INTERACTIVE: 'never',
      GIT_SSH_COMMAND: process.env.GIT_SSH_COMMAND ?? 'ssh -o BatchMode=yes',
      GIT_EDITOR: 'true',
    },
  })
  return { ok: result.status === 0, out: (result.stdout ?? '').trimEnd() }
}
const lines = (text) => text.split('\n').filter(Boolean)

// ---- where we are ----

if (!['start', 'message', 'stop'].includes(mode)) {
  console.error('Usage: sync.mjs start|message|stop')
  process.exit(1)
}
if (!existsSync(join(root, '.git'))) process.exit(0)
if (mode === 'message') {
  // Most messages end here: pulled recently and no news to deliver.
  try {
    const recent = JSON.parse(readFileSync(join(root, '.git', 'second-brain-sync.json'), 'utf8'))
    const isFresh = Date.now() - recent.pulledAt < PULL_EVERY_MS
    if (isFresh && !recent.notice && !recent.arrived?.length) process.exit(0)
  } catch {
    // no state yet
  }
}
// Only a repository of its own: never commit into one that merely contains this folder.
const prefix = git('rev-parse', '--show-prefix')
const gitDir = git('rev-parse', '--absolute-git-dir').out
const branch = git('symbolic-ref', '--short', '-q', 'HEAD').out
const remoteName = git('config', `branch.${branch}.remote`).out || 'origin'
const remote = git('remote', 'get-url', remoteName).out
if (!prefix.ok || prefix.out || !branch || !remote) process.exit(0)

const upstream = `refs/remotes/${remoteName}/${branch}`
const stateFile = join(gitDir, 'second-brain-sync.json')
const lock = join(gitDir, 'second-brain-sync.lock')

let session = ''
try {
  session = JSON.parse(readFileSync(0, 'utf8')).session_id ?? ''
} catch {
  // started by this script itself, without input
}
let state = {}
try {
  state = JSON.parse(readFileSync(stateFile, 'utf8'))
} catch {
  // first run
}
const saveState = (change) => {
  state = { ...state, ...change }
  writeFileSync(stateFile, JSON.stringify(state))
}

// ---- steps ----

const hasUpstream = () => git('rev-parse', '--verify', '-q', upstream).ok
const uncommitted = () => git('status', '--porcelain', '-uall', '--', NOTES).out !== ''
const unsentRange = () => (hasUpstream() ? `${upstream}..HEAD` : 'HEAD')
const hasUnsent = () =>
  uncommitted() || git('log', '--format=%h', unsentRange(), '--', NOTES).out !== ''

function checkSecrets() {
  const changed = hasUpstream()
    ? lines(git('diff', '--name-only', '--diff-filter=d', upstream, '--', NOTES).out)
    : lines(git('ls-files', '--', NOTES).out)
  const added = lines(git('ls-files', '--others', '--exclude-standard', '--', NOTES).out)
  const found = [...new Set([...changed, ...added])].filter((file) => {
    const path = join(root, file)
    return existsSync(path) && statSync(path).isFile() && hasSecret(readFileSync(path, 'utf8'))
  })
  if (found.length) {
    throw new Problem(`not sent, a password or key seems to be in ${found.join(', ')}`)
  }
}

function commitNotes() {
  if (!uncommitted()) return
  const done = git('add', '-A', '--', NOTES).ok && git('commit', '-q', '-m', 'Update notes', '--', NOTES).ok
  if (!done) throw new Problem('the notes could not be committed')
}

function pull() {
  saveState({ pulledAt: Date.now() })
  if (!git('fetch', '-q', remoteName).ok) throw new Problem('the repository could not be reached')
  if (!hasUpstream() || git('merge-base', '--is-ancestor', upstream, 'HEAD').ok) return
  const before = git('rev-parse', 'HEAD').out
  if (!git('merge', '-q', '--no-edit', upstream).ok) {
    // .gitattributes keeps both texts when a note changed on two computers. What is left is a
    // note edited here and removed there, or the other way round: keep the edited one.
    const conflicts = lines(git('diff', '--name-only', '--diff-filter=U').out)
    const settled =
      conflicts.length > 0 &&
      conflicts.every(
        (file) => file.startsWith(`${NOTES}/`) && existsSync(join(root, file)) && git('add', '--', file).ok,
      ) &&
      git('commit', '-q', '--no-edit').ok
    if (!settled) {
      git('merge', '--abort')
      throw new Problem('changes from the other computer need to be merged by hand (git pull)')
    }
  }
  const notes = lines(git('diff', '--name-only', before, 'HEAD', '--', NOTES).out)
  saveState({ arrived: [...new Set([...(state.arrived ?? []), ...notes])] })
}

function push() {
  if (!hasUnsent()) return
  // Sending the branch would send the user's own commits too; that is for the user to decide.
  if (git('log', '--no-merges', '--format=%h', unsentRange(), '--', '.', `:(exclude)${NOTES}`).out) {
    throw new Problem('not sent, you have commits of your own to push first (git push)')
  }
  if (git('push', '-q', remoteName, `HEAD:refs/heads/${branch}`).ok) return
  pull() // the other computer was faster
  if (!git('push', '-q', remoteName, `HEAD:refs/heads/${branch}`).ok) {
    throw new Problem('the notes could not be sent')
  }
}

async function sync() {
  if (mode !== 'stop') saveState({ pulledAt: Date.now() }) // also after a failure: try hourly
  // Before anything is committed, so that a refused note stays out of the history.
  const access = await visibility(remote, Math.min(timeLeft(), 8_000))
  if (access !== 'private') {
    if (!hasUnsent()) return
    throw new Problem(
      access === 'public'
        ? 'not sent, this repository is public'
        : 'not sent, could not make sure that the repository is private',
    )
  }
  if (['MERGE_HEAD', 'rebase-merge', 'rebase-apply'].some((name) => existsSync(join(gitDir, name)))) {
    throw new Problem('paused until the open merge or rebase is finished')
  }
  if (mode === 'stop') await import('./build-index.mjs') // the list of notes goes along
  let refused
  try {
    checkSecrets()
    commitNotes()
  } catch (error) {
    if (!(error instanceof Problem)) throw error
    refused = error
  }
  if (mode !== 'stop') pull() // also when a note may not be sent
  if (refused) throw refused
  if (mode === 'stop') push()
}

// ---- run ----

const isDue =
  mode === 'start' ||
  (mode === 'message' && Date.now() - (state.pulledAt ?? 0) > PULL_EVERY_MS) ||
  (mode === 'stop' && hasUnsent())

function takeLock() {
  try {
    if (Date.now() - statSync(lock).mtimeMs > STALE_LOCK_MS) rmSync(lock, { recursive: true })
  } catch {
    // not locked
  }
  try {
    mkdirSync(lock)
    return true
  } catch {
    return false // another sync is running; the next reply tries again
  }
}

if (isDue && takeLock()) {
  try {
    await sync()
  } catch (error) {
    if (!(error instanceof Problem)) throw error
    // Say the same thing once per session.
    const told = `${session}: ${error.message}`
    if (session && state.told !== told) saveState({ told, notice: error.message })
  } finally {
    rmSync(lock, { recursive: true, force: true })
  }
  if (mode === 'start' && hasUnsent()) {
    spawn(process.execPath, [fileURLToPath(import.meta.url), 'stop'], {
      cwd: root,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    }).unref()
  }
}

// Output of a background hook may come late or not at all, so stop leaves its news in the state
// file and the user's next message delivers it.
const output = {}
if (mode !== 'stop' && state.notice) {
  output.systemMessage = `sync: ${state.notice}`
  saveState({ notice: '' })
}
if (mode !== 'stop' && state.arrived?.length) {
  await import('./build-index.mjs')
  // The memory files may have been loaded before the pull finished.
  output.hookSpecificOutput = {
    hookEventName: mode === 'start' ? 'SessionStart' : 'UserPromptSubmit',
    additionalContext:
      'Notes just arrived from another computer. What you have in context may be older: read a ' +
      `file again before you rely on it. Changed: ${state.arrived.slice(0, 20).join(', ')}` +
      (state.arrived.length > 20 ? ' and more' : '') +
      '. A note changed on both computers holds both texts: tidy it if it repeats itself.',
  }
  saveState({ arrived: [] })
}
if (Object.keys(output).length) console.log(JSON.stringify(output))
