function secondHighest(s: string): number {
  const length = s.length;
  let largest = -1;
  let secondLargest = -1;

  for (let index = 0; index < length; index++) {
    // Map '0'..'9' to 0..9; letters ('a' = 97) map to values above 9
    const digit = s.charCodeAt(index) - 48;

    // Skip lowercase letters
    if (digit > 9) {
      continue;
    }

    if (digit > largest) {
      // New maximum pushes the old maximum down to second place
      secondLargest = largest;
      largest = digit;
    } else if (digit < largest && digit > secondLargest) {
      // Strictly between the two tracked values: becomes the new second largest
      secondLargest = digit;
    } else {
      continue;
    }

    // 8 is the highest possible answer (it needs a 9 above it), so stop scanning
    if (secondLargest === 8) {
      return 8;
    }
  }

  return secondLargest;
}
