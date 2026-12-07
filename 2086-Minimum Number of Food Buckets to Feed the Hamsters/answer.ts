const HAMSTER_CODE = 72;  // 'H'
const EMPTY_CODE = 46;    // '.'

/**
 * Computes the minimum number of food buckets needed to feed every hamster.
 *
 * @param hamsters - String made of 'H' (hamster) and '.' (empty cell).
 * @returns The minimum number of buckets, or -1 if some hamster cannot be fed.
 */
function minimumBuckets(hamsters: string): number {
  const length = hamsters.length;
  let bucketCount = 0;
  let index = 0;

  while (index < length) {
    if (hamsters.charCodeAt(index) !== HAMSTER_CODE) {
      index++;
      continue;
    }

    // Prefer the right cell: it can also feed the hamster at index + 2
    if (index + 1 < length && hamsters.charCodeAt(index + 1) === EMPTY_CODE) {
      bucketCount++;
      // Skip the bucket cell and the hamster it may also feed
      index += 3;
      continue;
    }

    // Fall back to the left cell when the right cell is blocked or out of range
    if (index > 0 && hamsters.charCodeAt(index - 1) === EMPTY_CODE) {
      bucketCount++;
      index++;
      continue;
    }

    // No empty neighbour on either side, so this hamster can never be fed
    return -1;
  }

  return bucketCount;
}
