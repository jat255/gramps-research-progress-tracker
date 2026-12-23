// Each bar covers a power-of-two range, so its boundaries follow the pedigree.
const maxSegments = 64

export function summarizeGeneration(row, generation, line, bandForSlot) {
  const prefix = line === 'all' ? '' : line.slice(0, generation)
  const positions = 2 ** (generation - prefix.length)
  const first = (parseInt(prefix, 2) || 0) * positions
  const size = Math.max(1, positions / maxSegments)
  const segments = Array.from({length: positions / size}, (_, index) => ({
    start: first + index * size,
    size,
    members: [],
    counts: new Map(),
  }))
  let identified = 0
  for (const slot of row) {
    if (!slot.key.startsWith(prefix)) continue
    const position = parseInt(slot.key, 2) || 0
    const segment = segments[Math.floor((position - first) / size)]
    segment.members.push(slot)
    const band = bandForSlot(slot)
    segment.counts.set(band, (segment.counts.get(band) ?? 0) + 1)
    if (slot.person) identified++
  }
  return {generation, positions, identified, segments}
}
