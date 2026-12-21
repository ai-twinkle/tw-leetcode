/**
 * Check whether two encoded strings can decode to the same original string.
 * @param s1 First encoded string
 * @param s2 Second encoded string
 * @returns True if a common original string exists
 */
function possiblyEquals(s1: string, s2: string): boolean {
  const length1 = s1.length;
  const length2 = s2.length;

  // Convert to char codes once so the hot loop avoids string indexing
  const codes1 = new Uint8Array(length1);
  const codes2 = new Uint8Array(length2);
  let maxNumber = 0;
  let runValue = 0;
  for (let index = 0; index < length1; index++) {
    const code = s1.charCodeAt(index);
    codes1[index] = code;
    if (code < 97) {
      runValue = runValue * 10 + code - 48;
      if (runValue > maxNumber) {
        maxNumber = runValue;
      }
    } else {
      runValue = 0;
    }
  }
  runValue = 0;
  for (let index = 0; index < length2; index++) {
    const code = s2.charCodeAt(index);
    codes2[index] = code;
    if (code < 97) {
      runValue = runValue * 10 + code - 48;
      if (runValue > maxNumber) {
        maxNumber = runValue;
      }
    } else {
      runValue = 0;
    }
  }

  // Only the lagging side expands digits, so |difference| never exceeds the largest number
  const offset = maxNumber;
  const differenceWidth = 2 * maxNumber + 1;
  const rowWidth = (length2 + 1) * differenceWidth;
  const visited = new Uint8Array((length1 + 1) * rowWidth);

  /**
   * Depth-first search over (position in s1, position in s2, pending length difference).
   * @param index1 Current position in s1
   * @param index2 Current position in s2
   * @param difference Wildcard length consumed by s1 minus that of s2
   * @returns True if the remaining suffixes can match
   */
  const search = (index1: number, index2: number, difference: number): boolean => {
    const key = index1 * rowWidth + index2 * differenceWidth + difference + offset;
    if (visited[key] === 1) {
      return false;
    }
    visited[key] = 1;

    if (index1 === length1 && index2 === length2) {
      return difference === 0;
    }

    // s1 is behind (or even): expand a number from s1
    if (difference <= 0 && index1 < length1 && codes1[index1] < 97) {
      let value = 0;
      let cursor = index1;
      while (cursor < length1 && codes1[cursor] < 97) {
        value = value * 10 + codes1[cursor] - 48;
        cursor++;
        if (search(cursor, index2, difference + value)) {
          return true;
        }
      }
      return false;
    }

    // s2 is behind (or even): expand a number from s2
    if (difference >= 0 && index2 < length2 && codes2[index2] < 97) {
      let value = 0;
      let cursor = index2;
      while (cursor < length2 && codes2[cursor] < 97) {
        value = value * 10 + codes2[cursor] - 48;
        cursor++;
        if (search(index1, cursor, difference - value)) {
          return true;
        }
      }
      return false;
    }

    // Both sides are at letters (or one side is exhausted)
    if (difference === 0) {
      if (index1 < length1 && index2 < length2 && codes1[index1] === codes2[index2]) {
        return search(index1 + 1, index2 + 1, 0);
      }
      return false;
    }

    // s1 is behind: its letter fills one slot of s2's pending wildcard
    if (difference < 0) {
      if (index1 < length1) {
        return search(index1 + 1, index2, difference + 1);
      }
      return false;
    }

    // s2 is behind: its letter fills one slot of s1's pending wildcard
    if (index2 < length2) {
      return search(index1, index2 + 1, difference - 1);
    }
    return false;
  };

  return search(0, 0, 0);
}
