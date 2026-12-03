import { Transform } from 'class-transformer'
export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))

/** Removes control characters and markup delimiters from free-text fields. */
export const SanitizeText = () =>
  Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, '')
          .trim()
      : value,
  )
