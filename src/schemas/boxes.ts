import { z } from 'zod'

export const MIN_BOXES = 3
export const MAX_BOXES = 10
export const MIN_VALUE = 1
export const MAX_VALUE = 99

export const DEFAULT_VALUES: readonly number[] = [42, 17, 68, 5, 91, 30]

export const BoxValueSchema = z.number().int().min(MIN_VALUE).max(MAX_VALUE)

export const BoxValuesSchema = z
  .array(BoxValueSchema)
  .min(MIN_BOXES)
  .max(MAX_BOXES)

/** Validate unknown data (URL hash, localStorage later). Falls back to defaults. */
export function parseBoxValues(input: unknown): number[] {
  const result = BoxValuesSchema.safeParse(input)
  return result.success ? result.data : [...DEFAULT_VALUES]
}
