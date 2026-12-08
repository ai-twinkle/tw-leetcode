function minimumAverageDifference(nums: number[]): number {
  const length = nums.length;
  const lastIndex = length - 1;

  // Total sum is at most 10^10, which stays exact in a double
  let totalSum = 0;
  for (let index = 0; index < length; index++) {
    totalSum += nums[index];
  }

  let prefixSum = 0;
  let bestIndex = 0;
  let bestDifference = Number.MAX_SAFE_INTEGER;

  // Scan every index except the last, so the suffix count is never zero
  for (let index = 0; index < lastIndex; index++) {
    prefixSum += nums[index];

    // Math.floor is required because the sums can exceed the 32-bit range, which rules out `| 0`
    const leftAverage = Math.floor(prefixSum / (index + 1));
    const rightAverage = Math.floor((totalSum - prefixSum) / (lastIndex - index));

    let difference = leftAverage - rightAverage;
    if (difference < 0) {
      difference = -difference;
    }

    // Strict comparison keeps the earliest index when there is a tie
    if (difference < bestDifference) {
      bestDifference = difference;
      bestIndex = index;

      // Zero is the lowest possible difference, so this is the earliest best answer
      if (difference === 0) {
        return index;
      }
    }
  }

  // The last index has an empty suffix, so it wins only if it is strictly better
  if (Math.floor(totalSum / length) < bestDifference) {
    return lastIndex;
  }

  return bestIndex;
}
