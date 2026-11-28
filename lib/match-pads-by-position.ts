export const matchPadsByPosition = <
  T extends { copper: { x: number; y: number } },
>(
  leftPads: T[],
  rightPads: T[],
): Array<readonly [T | null, T | null]> => {
  const candidates: Array<{
    leftIndex: number
    rightIndex: number
    distance: number
  }> = []

  for (let leftIndex = 0; leftIndex < leftPads.length; leftIndex++) {
    const leftPad = leftPads[leftIndex]!
    for (let rightIndex = 0; rightIndex < rightPads.length; rightIndex++) {
      const rightPad = rightPads[rightIndex]!
      candidates.push({
        leftIndex,
        rightIndex,
        distance: Math.hypot(
          leftPad.copper.x - rightPad.copper.x,
          leftPad.copper.y - rightPad.copper.y,
        ),
      })
    }
  }

  candidates.sort(
    (a, b) =>
      a.distance - b.distance ||
      a.leftIndex - b.leftIndex ||
      a.rightIndex - b.rightIndex,
  )

  const matchedRightByLeft = new Map<number, number>()
  const usedRight = new Set<number>()
  for (const candidate of candidates) {
    if (
      matchedRightByLeft.has(candidate.leftIndex) ||
      usedRight.has(candidate.rightIndex)
    ) {
      continue
    }
    matchedRightByLeft.set(candidate.leftIndex, candidate.rightIndex)
    usedRight.add(candidate.rightIndex)
  }

  const pairs: Array<readonly [T | null, T | null]> = []
  for (let leftIndex = 0; leftIndex < leftPads.length; leftIndex++) {
    const rightIndex = matchedRightByLeft.get(leftIndex)
    pairs.push([
      leftPads[leftIndex]!,
      rightIndex === undefined ? null : rightPads[rightIndex]!,
    ])
  }
  for (let rightIndex = 0; rightIndex < rightPads.length; rightIndex++) {
    if (!usedRight.has(rightIndex)) {
      pairs.push([null, rightPads[rightIndex]!])
    }
  }

  return pairs
}
