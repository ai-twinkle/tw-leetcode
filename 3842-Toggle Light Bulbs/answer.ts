function toggleLightBulbs(bulbs: number[]): number[] {
  // 4 x 32 bits = 128 bits, enough to cover bulbs 1..100
  const bitWords = new Int32Array(4);
  const length = bulbs.length;

  // Flip the bit for each bulb (bulb n is stored at bit index n - 1)
  for (let index = 0; index < length; index++) {
    const bitIndex = bulbs[index] - 1;
    bitWords[bitIndex >>> 5] ^= 1 << (bitIndex & 31);
  }

  const result: number[] = [];

  // Read set bits from low to high, so the output is already sorted
  for (let wordIndex = 0; wordIndex < 4; wordIndex++) {
    let word = bitWords[wordIndex];
    const baseNumber = (wordIndex << 5) + 1;

    while (word !== 0) {
      // Keep only the lowest set bit
      const lowestBit = word & -word;

      // Turn that bit into its position (0..31), then into a bulb number
      result.push(baseNumber + 31 - Math.clz32(lowestBit));

      // Clear the bit and move on to the next one
      word ^= lowestBit;
    }
  }

  return result;
}
