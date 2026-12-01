/**
 * Computes the greatest common divisor using the iterative Euclidean algorithm.
 * @param first - First positive integer
 * @param second - Second positive integer
 * @returns The greatest common divisor of both inputs
 */
function greatestCommonDivisor(first: number, second: number): number {
  while (second !== 0) {
    const remainder = first % second;
    first = second;
    second = remainder;
  }
  return first;
}

/**
 * Finds the n-th positive integer divisible by a, b, or c.
 * @param n - The 1-based rank of the ugly number to find
 * @param a - First divisor
 * @param b - Second divisor
 * @param c - Third divisor
 * @returns The n-th ugly number
 */
function nthUglyNumber(n: number, a: number, b: number, c: number): number {
  const RESULT_LIMIT = 2e9;

  // Pairwise LCMs; any value above the limit contributes zero, so float imprecision there is harmless
  const lcmAB = a / greatestCommonDivisor(a, b) * b;
  const lcmAC = a / greatestCommonDivisor(a, c) * c;
  const lcmBC = b / greatestCommonDivisor(b, c) * c;

  // Triple LCM is only meaningful when lcmAB is within range; otherwise treat it as unreachable
  let lcmABC = Infinity;
  if (lcmAB <= RESULT_LIMIT) {
    lcmABC = lcmAB / greatestCommonDivisor(lcmAB, c) * c;
  }

  // Tight bounds: count(x) <= x/a + x/b + x/c gives the lower bound, and count(n * min) >= n gives the upper bound
  let low = Math.floor(n / (1 / a + 1 / b + 1 / c));
  if (low < 1) {
    low = 1;
  }
  let high = Math.min(n * Math.min(a, b, c), RESULT_LIMIT);

  // Binary search for the smallest value whose ugly count reaches n
  while (low < high) {
    const middle = Math.floor((low + high) / 2);

    // Inclusion-exclusion count of multiples of a, b, or c up to middle
    const uglyCount =
      Math.floor(middle / a) + Math.floor(middle / b) + Math.floor(middle / c)
      - Math.floor(middle / lcmAB) - Math.floor(middle / lcmAC) - Math.floor(middle / lcmBC)
      + Math.floor(middle / lcmABC);

    if (uglyCount >= n) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }

  return low;
}
