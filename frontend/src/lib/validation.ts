import { z } from 'zod'

const byteLengthAtMost = (value: string) =>
  new TextEncoder().encode(value).length <= 72

/** Shared rule for passwords accepted by the API. */
export const passwordSchema = z
  .string()
  .min(8, 'Use pelo menos 8 caracteres')
  .regex(/[a-z]/, 'Inclua uma letra minúscula')
  .regex(/[A-Z]/, 'Inclua uma letra maiúscula')
  .regex(/\d/, 'Inclua um número')
  .regex(/[^A-Za-z0-9\s]/, 'Inclua um caractere especial')
  .refine(byteLengthAtMost, 'Use até 72 bytes')
