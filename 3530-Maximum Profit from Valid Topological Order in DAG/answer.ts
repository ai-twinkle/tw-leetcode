function maxProfit(n: number, edges: number[][], score: number[]): number {
  const fullMask = (1 << n) - 1;

  // Bitmask of nodes that must be placed before each node
  const prerequisiteMask = new Int32Array(n);
  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex++) {
    const edge = edges[edgeIndex];
    prerequisiteMask[edge[1]] |= 1 << edge[0];
  }

  const nodeScore = Int32Array.from(score);

  // Max profit is at most 1e5 * (1 + ... + 22) = 2.53e7, so Int32 is safe; -1 marks unreachable states
  const bestProfit = new Int32Array(fullMask + 1).fill(-1);
  bestProfit[0] = 0;

  for (let mask = 0; mask < fullMask; mask++) {
    const currentProfit = bestProfit[mask];

    // Skip masks that are not prerequisite-closed (heavily pruned in dense DAGs)
    if (currentProfit < 0) {
      continue;
    }

    // Branch-free popcount gives the number of nodes already placed
    let placedCount = mask - ((mask >>> 1) & 0x55555555);
    placedCount = (placedCount & 0x33333333) + ((placedCount >>> 2) & 0x33333333);
    placedCount = Math.imul((placedCount + (placedCount >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
    const position = placedCount + 1;

    // Iterate only over unplaced nodes using lowest-bit extraction
    let remaining = fullMask & ~mask;
    while (remaining !== 0) {
      const lowestBit = remaining & -remaining;
      remaining ^= lowestBit;
      const node = 31 - Math.clz32(lowestBit);
      const required = prerequisiteMask[node];

      // A node can be placed next only when all its prerequisites are already in the mask
      if ((required & mask) === required) {
        const nextMask = mask | lowestBit;
        const candidate = currentProfit + nodeScore[node] * position;
        if (candidate > bestProfit[nextMask]) {
          bestProfit[nextMask] = candidate;
        }
      }
    }
  }

  return bestProfit[fullMask];
}
