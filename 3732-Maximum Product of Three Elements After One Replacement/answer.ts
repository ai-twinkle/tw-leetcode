function maxProduct(nums: number[]): number {
  const length = nums.length;
  const replacementMagnitude = 100000;

  // Track the two largest absolute values; 0 is a safe floor since absolute values are non-negative
  let largestMagnitude = 0;
  let secondLargestMagnitude = 0;

  for (let index = 0; index < length; index++) {
    const value = nums[index];

    // Branch-based absolute value avoids the Math.abs call overhead
    const magnitude = value < 0 ? -value : value;

    if (magnitude > secondLargestMagnitude) {
      if (magnitude > largestMagnitude) {
        secondLargestMagnitude = largestMagnitude;
        largestMagnitude = magnitude;
      } else {
        secondLargestMagnitude = magnitude;
      }

      // Both slots hit the constraint ceiling, so no later element can improve the answer
      if (secondLargestMagnitude === replacementMagnitude) {
        break;
      }
    }
  }

  // The replaced element takes ±100000 with whichever sign makes the product positive
  return largestMagnitude * secondLargestMagnitude * replacementMagnitude;
}
