function kthDistinct(arr: string[], k: number): string {
  const length = arr.length;

  // Table size is a power of two at least twice the input length, so probe chains stay short
  let bits = 4;
  while ((1 << bits) < (length << 1)) {
    bits++;
  }
  const capacity = 1 << bits;
  const mask = capacity - 1;
  const shift = 32 - bits;

  // Encoded keys (0 means an empty slot), how often each key appears, and each string's slot
  const tableKeys = new Int32Array(capacity);
  const tableCounts = new Uint16Array(capacity);
  const slotOfIndex = new Uint16Array(length);

  for (let index = 0; index < length; index++) {
    const word = arr[index];
    const wordLength = word.length;

    // Base-27 encoding with letters mapped to 1..26 gives a unique non-zero key (max 27^5 - 1)
    let code = 0;
    for (let position = 0; position < wordLength; position++) {
      code = code * 27 + (word.charCodeAt(position) - 96);
    }

    // Fibonacci hashing, then linear probing until the key or an empty slot is found
    let slot = Math.imul(code, 0x9E3779B1) >>> shift;
    while (true) {
      const storedKey = tableKeys[slot];
      if (storedKey === code) {
        break;
      }
      if (storedKey === 0) {
        tableKeys[slot] = code;
        break;
      }
      slot = (slot + 1) & mask;
    }

    tableCounts[slot]++;
    slotOfIndex[index] = slot;
  }

  // Walk the strings in their original order and count only those that appear once
  let remaining = k;
  for (let index = 0; index < length; index++) {
    if (tableCounts[slotOfIndex[index]] === 1) {
      remaining--;
      if (remaining === 0) {
        return arr[index];
      }
    }
  }

  return "";
}
