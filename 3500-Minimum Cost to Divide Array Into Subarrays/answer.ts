function minimumCost(nums: number[], cost: number[], k: number): number {
  const length = nums.length;

  // Prefix sums of nums and cost (index i covers elements [0, i)).
  const prefixNums = new Float64Array(length + 1);
  const prefixCost = new Float64Array(length + 1);
  for (let index = 0; index < length; index++) {
    prefixNums[index + 1] = prefixNums[index] + nums[index];
    prefixCost[index + 1] = prefixCost[index] + cost[index];
  }
  const totalCost = prefixCost[length];
  const constantPenalty = k * totalCost;

  // Line l: slope = -prefixCost[l], intercept = dp[l] - k * prefixCost[l]; slopes strictly decrease.
  const hullSlope = new Float64Array(length + 1);
  const hullIntercept = new Float64Array(length + 1);
  let hullSize = 0;
  let queryPointer = 0;

  // Start state dp[0] = 0 contributes the first line.
  hullSlope[0] = 0;
  hullIntercept[0] = 0;
  hullSize = 1;

  let currentDp = 0;
  for (let end = 1; end <= length; end++) {
    const queryX = prefixNums[end];

    // Query x is strictly increasing, so advance the pointer monotonically.
    if (queryPointer >= hullSize) {
      queryPointer = hullSize - 1;
    }
    while (
      queryPointer + 1 < hullSize &&
      hullIntercept[queryPointer + 1] + hullSlope[queryPointer + 1] * queryX <=
      hullIntercept[queryPointer] + hullSlope[queryPointer] * queryX
      ) {
      queryPointer++;
    }
    const bestLineValue = hullIntercept[queryPointer] + hullSlope[queryPointer] * queryX;

    // dp[end] = prefixNums[end] * prefixCost[end] + k * totalCost + best line value.
    currentDp = queryX * prefixCost[end] + constantPenalty + bestLineValue;

    if (end === length) {
      break;
    }

    // Insert the line for a subarray starting at index `end`.
    const newSlope = -prefixCost[end];
    const newIntercept = currentDp - k * prefixCost[end];
    while (hullSize >= 2) {
      const firstSlope = hullSlope[hullSize - 2];
      const firstIntercept = hullIntercept[hullSize - 2];
      const middleSlope = hullSlope[hullSize - 1];
      const middleIntercept = hullIntercept[hullSize - 1];

      // Middle line is redundant if the new line overtakes the first line no later than the middle does.
      const firstMiddleCross = (middleIntercept - firstIntercept) / (firstSlope - middleSlope);
      const firstNewCross = (newIntercept - firstIntercept) / (firstSlope - newSlope);
      if (firstNewCross <= firstMiddleCross) {
        hullSize--;
      } else {
        break;
      }
    }
    hullSlope[hullSize] = newSlope;
    hullIntercept[hullSize] = newIntercept;
    hullSize++;
  }

  return currentDp;
}
