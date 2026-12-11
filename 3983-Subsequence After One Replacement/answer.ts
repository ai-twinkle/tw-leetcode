function canMakeSubsequence(s: string, t: string): boolean {
  const sourceLength = s.length;
  const targetLength = t.length;

  // A subsequence can never be longer than the string containing it
  if (sourceLength > targetLength) {
    return false;
  }

  // suffixStart[i] = latest start index in t that still matches s[i..], or -1 if impossible
  const suffixStart = new Int32Array(sourceLength + 1).fill(-1);
  suffixStart[sourceLength] = targetLength;

  // Greedy right-to-left matching gives the latest possible start for every suffix
  let targetIndex = targetLength - 1;
  for (let sourceIndex = sourceLength - 1; sourceIndex >= 0; sourceIndex--) {
    const sourceCode = s.charCodeAt(sourceIndex);
    while (targetIndex >= 0 && t.charCodeAt(targetIndex) !== sourceCode) {
      targetIndex--;
    }
    if (targetIndex < 0) {
      break;
    }
    suffixStart[sourceIndex] = targetIndex;
    targetIndex--;
  }

  // Greedy left-to-right matching tracks the earliest end of every prefix
  let position = 0;
  for (let sourceIndex = 0; sourceIndex < sourceLength; sourceIndex++) {
    // A free slot exists between the matched prefix and suffix: replace s[sourceIndex] there
    if (position < suffixStart[sourceIndex + 1]) {
      return true;
    }

    const sourceCode = s.charCodeAt(sourceIndex);
    while (position < targetLength && t.charCodeAt(position) !== sourceCode) {
      position++;
    }

    // Prefix cannot be matched, and every earlier replacement point has already failed
    if (position === targetLength) {
      return false;
    }
    position++;
  }

  // The whole of s matched without any replacement
  return true;
}
