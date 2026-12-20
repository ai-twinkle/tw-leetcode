function subArrayRanges(nums: number[]): number {
  const length = nums.length;

  // Index stacks, stored in typed arrays (n ≤ 1000 fits Int32 easily)
  const minStack = new Int32Array(length);
  const maxStack = new Int32Array(length);
  let minTop = -1;
  let maxTop = -1;
  let result = 0;

  for (let index = 0; index < length; index++) {
    const current = nums[index];

    // Increasing stack: each popped element is a minimum for (popped - left) * (index - popped) subarrays
    while (minTop >= 0 && nums[minStack[minTop]] > current) {
      const popped = minStack[minTop--];
      const left = minTop >= 0 ? minStack[minTop] : -1;
      result -= nums[popped] * (popped - left) * (index - popped);
    }
    minStack[++minTop] = index;

    // Decreasing stack: each popped element is a maximum for (popped - left) * (index - popped) subarrays
    while (maxTop >= 0 && nums[maxStack[maxTop]] < current) {
      const popped = maxStack[maxTop--];
      const left = maxTop >= 0 ? maxStack[maxTop] : -1;
      result += nums[popped] * (popped - left) * (index - popped);
    }
    maxStack[++maxTop] = index;
  }

  // Empty both stacks with the right boundary at length (the base code's end sentinel, without copying the array)
  while (minTop >= 0) {
    const popped = minStack[minTop--];
    const left = minTop >= 0 ? minStack[minTop] : -1;
    result -= nums[popped] * (popped - left) * (length - popped);
  }

  while (maxTop >= 0) {
    const popped = maxStack[maxTop--];
    const left = maxTop >= 0 ? maxStack[maxTop] : -1;
    result += nums[popped] * (popped - left) * (length - popped);
  }

  return result;
}
