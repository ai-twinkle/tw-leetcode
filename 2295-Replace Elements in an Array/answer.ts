// Value-to-index lookup table covering every possible value (1..10^6), created once when the module loads
const positionByValue = new Int32Array(1_000_001);

/**
 * Applies the replacement operations to nums in place and returns the result.
 *
 * @param nums - Distinct positive integers that get modified in place
 * @param operations - Pairs of [existingValue, replacementValue]
 * @returns The array after all operations are applied
 */
function arrayChange(nums: number[], operations: number[][]): number[] {
  const lookup = positionByValue;
  const numsLength = nums.length;
  const operationCount = operations.length;

  // Record the index of every starting value
  for (let index = 0; index < numsLength; index++) {
    lookup[nums[index]] = index;
  }

  for (let operationIndex = 0; operationIndex < operationCount; operationIndex++) {
    // Read the pair once so the outer array is indexed only once
    const operation = operations[operationIndex];
    const oldValue = operation[0];
    const newValue = operation[1];

    // The new value takes over the old value's slot; the old entry needs no clearing because it is never read again
    const targetIndex = lookup[oldValue];
    lookup[newValue] = targetIndex;
    nums[targetIndex] = newValue;
  }

  return nums;
}
