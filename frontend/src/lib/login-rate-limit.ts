const storageKey = 'financy.login-attempts'
const windowMs = 60_000
const maxAttempts = 5

type Attempts = { timestamps: number[] }

function read(now: number): Attempts {
  try {
    const stored = sessionStorage.getItem(storageKey)
    const value: unknown = stored ? JSON.parse(stored) : { timestamps: [] }
    if (
      !value ||
      typeof value !== 'object' ||
      !Array.isArray((value as Attempts).timestamps)
    )
      return { timestamps: [] }
    return {
      timestamps: (value as Attempts).timestamps.filter(
        (timestamp): timestamp is number =>
          typeof timestamp === 'number' && timestamp > now - windowMs,
      ),
    }
  } catch {
    return { timestamps: [] }
  }
}

function write(attempts: Attempts) {
  sessionStorage.setItem(storageKey, JSON.stringify(attempts))
}

/** Returns an error message when the local attempt budget has been exhausted. */
export function registerLoginAttempt() {
  const now = Date.now()
  const attempts = read(now)
  if (attempts.timestamps.length >= maxAttempts) {
    const remaining = Math.ceil((attempts.timestamps[0] + windowMs - now) / 1000)
    return `Muitas tentativas. Aguarde ${remaining} segundos para tentar novamente.`
  }
  attempts.timestamps.push(now)
  write(attempts)
  return undefined
}

export function clearLoginAttempts() {
  sessionStorage.removeItem(storageKey)
}
