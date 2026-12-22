function minDeletion(s: string, k: number): number {
  const length = s.length;

  // Distinct characters can never exceed the string length, so no deletion is needed
  if (length <= k) {
    return 0;
  }

  // Count each letter's occurrences with a typed array indexed by char code
  const letterCount = new Uint8Array(26);
  for (let index = 0; index < length; index++) {
    letterCount[s.charCodeAt(index) - 97]++;
  }

  // Bucket the letters by frequency (max frequency is 16) to avoid sorting
  const frequencyBucket = new Uint8Array(17);
  let distinctCount = 0;
  for (let letter = 0; letter < 26; letter++) {
    const count = letterCount[letter];
    if (count !== 0) {
      frequencyBucket[count]++;
      distinctCount++;
    }
  }

  let lettersToRemove = distinctCount - k;
  if (lettersToRemove <= 0) {
    return 0;
  }

  // Remove the least frequent letters first, which minimizes total deletions
  let deletions = 0;
  for (let frequency = 1; lettersToRemove > 0; frequency++) {
    const available = frequencyBucket[frequency];
    if (available === 0) {
      continue;
    }

    const taken = available < lettersToRemove ? available : lettersToRemove;
    deletions += taken * frequency;
    lettersToRemove -= taken;
  }

  return deletions;
}
