function firstMatchingIndex(s: string): number {
  const length = s.length;
  // A match at i implies a match at its mirror n-1-i, so scanning up to the middle is enough
  const halfLimit = (length - 1) >> 1;

  for (let leftIndex = 0, rightIndex = length - 1; leftIndex <= halfLimit; leftIndex++, rightIndex--) {
    // Compare character codes as integers instead of building one-character strings
    if (s.charCodeAt(leftIndex) === s.charCodeAt(rightIndex)) {
      return leftIndex;
    }
  }

  return -1;
}
