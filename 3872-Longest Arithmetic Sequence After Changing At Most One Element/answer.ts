function longestArithmetic(nums: number[]): number {
  const length = nums.length;
  const leftRun = new Int32Array(length);
  const rightRun = new Int32Array(length);

  // leftRun[i] = length of the longest arithmetic run ending at i
  leftRun[0] = 1;
  leftRun[1] = 2;
  let best = 2;
  for (let index = 2; index < length; index++) {
    if (nums[index] - nums[index - 1] === nums[index - 1] - nums[index - 2]) {
      leftRun[index] = leftRun[index - 1] + 1;
    } else {
      leftRun[index] = 2;
    }
    if (leftRun[index] > best) {
      best = leftRun[index];
    }
  }

  // Replacing the element right after (or before) any run extends it by one
  if (best + 1 >= length) {
    return length;
  }
  best += 1;

  // rightRun[i] = length of the longest arithmetic run starting at i
  rightRun[length - 1] = 1;
  rightRun[length - 2] = 2;
  for (let index = length - 3; index >= 0; index--) {
    if (nums[index + 1] - nums[index] === nums[index + 2] - nums[index + 1]) {
      rightRun[index] = rightRun[index + 1] + 1;
    } else {
      rightRun[index] = 2;
    }
  }

  // Try replacing an interior element so it bridges its two neighbours
  for (let index = 1; index < length - 1; index++) {
    const span = nums[index + 1] - nums[index - 1];

    // The bridged difference must be an integer
    if ((span & 1) !== 0) {
      continue;
    }
    const halfDifference = span >> 1;

    // Join the left run only if its difference matches the bridged difference
    let leftPart = 1;
    if (index >= 2 && nums[index - 1] - nums[index - 2] === halfDifference) {
      leftPart = leftRun[index - 1];
    }

    // Join the right run only if its difference matches the bridged difference
    let rightPart = 1;
    if (index + 2 < length && nums[index + 2] - nums[index + 1] === halfDifference) {
      rightPart = rightRun[index + 1];
    }

    const total = leftPart + 1 + rightPart;
    if (total > best) {
      best = total;
    }
  }

  return best;
}
