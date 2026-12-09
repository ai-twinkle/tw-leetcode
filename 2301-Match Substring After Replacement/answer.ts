function matchReplacement(s: string, sub: string, mappings: string[][]): boolean {
  const subLength = sub.length;
  const sourceLength = s.length;
  const wordCount = (subLength + 31) >>> 5;

  // Bit j of positionMask[character] is set when sub[j] equals that character
  const positionMask = new Int32Array(128 * wordCount);
  for (let index = 0; index < subLength; index++) {
    positionMask[sub.charCodeAt(index) * wordCount + (index >>> 5)] |= 1 << (index & 31);
  }

  // Text character t may match sub[j] if sub[j] === t, or a mapping sub[j] -> t exists
  const matchMask = positionMask.slice();
  for (let mappingIndex = 0; mappingIndex < mappings.length; mappingIndex++) {
    const sourceBase = mappings[mappingIndex][0].charCodeAt(0) * wordCount;
    const targetBase = mappings[mappingIndex][1].charCodeAt(0) * wordCount;
    for (let word = 0; word < wordCount; word++) {
      matchMask[targetBase + word] |= positionMask[sourceBase + word];
    }
  }

  const state = new Int32Array(wordCount);
  const lastWord = wordCount - 1;
  const finalBit = 1 << ((subLength - 1) & 31);
  // Only words that can contain live bits need processing; bits advance at most one word per step
  let activeWordLimit = 1;

  for (let position = 0; position < sourceLength; position++) {
    const maskBase = s.charCodeAt(position) * wordCount;
    let carry = 1;
    let highestNonZero = -1;

    // Shift state left by one (multi-word, carrying the top bit) and filter by allowed positions
    for (let word = 0; word < activeWordLimit; word++) {
      const value = state[word];
      const next = ((value << 1) | carry) & matchMask[maskBase + word];
      carry = value >>> 31;
      state[word] = next;
      if (next !== 0) {
        highestNonZero = word;
      }
    }

    // The final pattern bit set means the whole sub matched ending at this position
    if ((state[lastWord] & finalBit) !== 0) {
      return true;
    }

    activeWordLimit = highestNonZero + 2;
    if (activeWordLimit > wordCount) {
      activeWordLimit = wordCount;
    }
  }

  return false;
}
