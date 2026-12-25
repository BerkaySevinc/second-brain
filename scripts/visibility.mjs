// Finds out whether a Git repository is public by asking for it without signing in, as a
// stranger would. Works with any host that serves Git over HTTPS: GitHub, GitLab, Bitbucket...

// These answer "sign in" for public repositories too, so the answer proves nothing there.
const UNRELIABLE_HOSTS = /(?:^|\.)(?:dev\.azure\.com|visualstudio\.com)$/

/** The address a stranger would use, or null for a folder on this computer or network. */
export function publicUrl(remote) {
  const url = remote.match(/^(?:https?|ssh|git):\/\/(?:[^/@]*@)?([^/:]+)(:\d+)?\/(.+)$/)
  if (url) return `https://${url[1]}${remote.startsWith('http') ? (url[2] ?? '') : ''}/${url[3]}`
  const short = remote.match(/^(?:[^/@\\]+@)?([^/:\\]{2,}):(?!\\)(.+)$/) // git@host:owner/name
  return short ? `https://${short[1]}/${short[2].replace(/^\//, '')}` : null
}

/** 'public', 'private' or 'unknown'. Callers must treat 'unknown' as unsafe. */
export async function visibility(remote, timeout) {
  if (/^file:/.test(remote)) return 'private'
  const url = publicUrl(remote)
  if (!url) return 'private'
  try {
    const base = url.replace(/\/$/, '')
    if (UNRELIABLE_HOSTS.test(new URL(base).hostname)) return 'unknown'
    const answer = await fetch(`${base}/info/refs?service=git-upload-pack`, {
      headers: { 'User-Agent': 'git/2' },
      signal: AbortSignal.timeout(timeout),
    })
    if (answer.ok) {
      const isGit = answer.headers.get('content-type')?.includes('git-upload-pack')
      return isGit ? 'public' : 'unknown'
    }
    return [401, 403, 404].includes(answer.status) ? 'private' : 'unknown'
  } catch {
    return 'unknown'
  }
}
