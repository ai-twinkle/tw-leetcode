function longestSubarray(nums: number[]): number {
  const length = nums.length;

  // Any array of length 1 or 2 can be made non-decreasing with one replacement
  if (length <= 2) {
    return length;
  }

  // Non-decreasing run ending at index - 2 (no replacement used)
  let previousPreviousRun = 1;
  // Non-decreasing run ending at index - 1 (no replacement used)
  let previousRun = 1;
  // Best length ending at index - 1 where index - 1 is original and the replacement happened earlier
  let previousReplacedEarlier = 0;
  let best = 1;

  for (let index = 1; index < length; index++) {
    const current = nums[index];
    const isAscending = nums[index - 1] <= current;

    // Case 1: replace the current element so it continues the run before it
    const replacedCurrent = previousRun + 1;

    // Case 2a: replace index - 1 so it sits between nums[index - 2] and current
    let replacedEarlier = (index >= 2 && nums[index - 2] <= current) ? previousPreviousRun + 2 : 2;

    // Case 2b: the replacement is further back, so extend that window with the current element
    if (isAscending && previousReplacedEarlier + 1 > replacedEarlier) {
      replacedEarlier = previousReplacedEarlier + 1;
    }

    const currentRun = isAscending ? previousRun + 1 : 1;

    // replacedCurrent is always >= currentRun, so the plain run never needs a separate check
    if (replacedCurrent > best) {
      best = replacedCurrent;
    }
    if (replacedEarlier > best) {
      best = replacedEarlier;
    }

    // Shift the rolling states forward by one position
    previousPreviousRun = previousRun;
    previousRun = currentRun;
    previousReplacedEarlier = replacedEarlier;
  }

  return best;
}
