/**
 * Decodes a range of character codes into a string in chunks to avoid call-stack limits.
 * @param characterCodes - Buffer containing character codes.
 * @param length - Number of valid codes at the start of the buffer.
 * @returns The decoded string.
 */
function decodeCharacterCodes(characterCodes: Uint8Array, length: number): string {
  const chunkSize = 8192;
  let result = "";

  for (let start = 0; start < length; start += chunkSize) {
    const end = start + chunkSize < length ? start + chunkSize : length;
    // Convert one bounded chunk at a time to keep apply() arguments small
    result += String.fromCharCode.apply(
      null,
      characterCodes.subarray(start, end) as unknown as number[]
    );
  }

  return result;
}

/**
 * Removes adjacent alphabet-consecutive pairs (circular) until none remain.
 * @param s - Input string of lowercase English letters.
 * @returns The resulting string after all removals.
 */
function resultingString(s: string): string {
  const length = s.length;
  const stack = new Uint8Array(length);
  let stackSize = 0;

  for (let index = 0; index < length; index++) {
    const currentCode = s.charCodeAt(index);

    if (stackSize > 0) {
      const difference = currentCode - stack[stackSize - 1];

      // Consecutive letters differ by 1, or by 25 for the circular 'a'/'z' pair
      if (
        difference === 1 || difference === -1 ||
        difference === 25 || difference === -25
      ) {
        stackSize--;
        continue;
      }
    }

    stack[stackSize] = currentCode;
    stackSize++;
  }

  // Nothing survived, so skip decoding
  if (stackSize === 0) {
    return "";
  }

  return decodeCharacterCodes(stack, stackSize);
}
