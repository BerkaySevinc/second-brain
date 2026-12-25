// Recognises passwords and keys in notes by their shape. Used by sync.mjs before notes are sent.

const PATTERNS = [
  /\bgh[pousr]_[A-Za-z0-9]{30,}/, // GitHub
  /\bgithub_pat_[A-Za-z0-9_]{30,}/,
  /\bglpat-[A-Za-z0-9_-]{18,}/, // GitLab
  /\bsk-[A-Za-z0-9_-]{20,}/, // Anthropic, OpenAI
  /\b[srp]k_live_[A-Za-z0-9]{16,}/, // Stripe
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/, // AWS
  /\bAIza[A-Za-z0-9_-]{35}/, // Google
  /\bxox[abeprs]-[A-Za-z0-9-]{10,}/, // Slack
  /\bnpm_[A-Za-z0-9]{36}/,
  /\bhf_[A-Za-z0-9]{30,}/, // Hugging Face
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./, // JSON web token
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /:\/\/[^\s:/@]+:[^\s:/@]+@/, // https://user:password@host
]
// "password: hunter2", "şifre = 1234": a label followed by a value that holds a digit.
const LABELLED =
  /(?:password|passwd|passcode|pwd|şifre\p{L}*|sifre\p{L}*|parola\p{L}*|secret|token|api[ _-]?key|api anahtar\p{L}*)[*_`"']*\s*[:=][\s*_`"']*(?=[^\s]*\d)[^\s]{4,}/iu

/** Whether the text seems to hold a password or key. */
export const hasSecret = (text) =>
  LABELLED.test(text) || PATTERNS.some((pattern) => pattern.test(text))
