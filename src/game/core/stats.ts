import type { SortingAlgorithm } from '../../algorithms/registry'
import type { Order } from '../../algorithms/types'
import { opCounters } from '../../algorithms/sorting/opCounts'
import { PRESETS, makePreset, type PresetId, type Rng } from './presets'
import { countWork } from '../modes/race'
import { MAX_BOXES } from '../../schemas/boxes'

export const SCALING_SIZES: readonly number[] = [10, 50, 100, 250, 500, 1000]
export const SHAPES: readonly PresetId[] = [
  'sorted',
  'nearly-sorted',
  'random',
  'reversed',
]
export const SAMPLES = 20

/** Big lists cost more to count, so they get fewer samples. */
export function samplesFor(size: number): number {
  if (size <= 100) return SAMPLES
  if (size <= 250) return 10
  return 5
}

/** Small seeded generator so the charts show the same numbers every time. */
export function seededRng(seed: number): Rng {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function sampleInputs(
  preset: PresetId,
  size: number,
  order: Order,
  samples: number,
): number[][] {
  const rng = seededRng(size * 97 + preset.length)
  // Charts go beyond the 10-box game limit. These lists are never played.
  if (size > MAX_BOXES) {
    return Array.from({ length: samples }, () =>
      Array.from({ length: size }, () => 1 + Math.floor(rng() * 999)),
    )
  }
  return Array.from({ length: samples }, () =>
    makePreset(preset, size, order, rng),
  )
}

/** The fast counter when there is one, otherwise the step generator. */
function opsFor(
  algorithm: SortingAlgorithm,
  input: readonly number[],
  order: Order,
): number {
  const counter = opCounters[algorithm.id]
  return counter
    ? counter(input, order)
    : countWork(algorithm.run(input, { order }))
}

function averageWork(
  algorithm: SortingAlgorithm,
  inputs: readonly number[][],
  order: Order,
): number {
  if (inputs.length === 0) return 0
  const total = inputs.reduce(
    (sum, input) => sum + opsFor(algorithm, input, order),
    0,
  )
  return round1(total / inputs.length)
}

export interface Series {
  id: string
  name: string
  values: number[]
}

/** Average operations (comparisons + swaps + writes) per list size, on random lists. */
export function scalingSeries(
  algorithms: readonly SortingAlgorithm[],
  sizes: readonly number[] = SCALING_SIZES,
  order: Order = 'asc',
  samples?: number,
): Series[] {
  const inputsBySize = sizes.map((n) =>
    sampleInputs('random', n, order, samples ?? samplesFor(n)),
  )
  return algorithms.map((algorithm) => ({
    id: algorithm.id,
    name: algorithm.name,
    values: inputsBySize.map((inputs) => averageWork(algorithm, inputs, order)),
  }))
}

export interface ShapeRow {
  preset: PresetId
  label: string
  values: { id: string; name: string; value: number }[]
}

/** Average operations for one list size, split by how the list starts out. */
export function shapeRows(
  algorithms: readonly SortingAlgorithm[],
  size = 8,
  order: Order = 'asc',
  samples: number = SAMPLES,
): ShapeRow[] {
  return SHAPES.map((preset) => {
    const inputs = sampleInputs(preset, size, order, samples)
    return {
      preset,
      label: PRESETS.find((p) => p.id === preset)?.label ?? preset,
      values: algorithms.map((algorithm) => ({
        id: algorithm.id,
        name: algorithm.name,
        value: averageWork(algorithm, inputs, order),
      })),
    }
  })
}
