/**
 * The knows API is defined in the parent class Relation.
 * isBadVersion(version: number): boolean {
 *     ...
 * };
 */

/**
 * Builds a finder for the first bad version using the provided API.
 * @param isBadVersion - API that returns whether the given version is bad
 * @returns A function that takes n and returns the first bad version
 */
var solution = function (isBadVersion: any) {

  /**
   * Binary search for the first bad version within [1, n].
   * @param n - Total number of versions
   * @returns The first bad version
   */
  return function (n: number): number {
    let lowVersion = 1;
    let highVersion = n;

    // Narrow the range until one candidate is left: it is the first bad version
    while (lowVersion < highVersion) {
      // Unsigned shift keeps the midpoint exact, since low + high stays below 2^32
      const middleVersion = (lowVersion + highVersion) >>> 1;

      if (isBadVersion(middleVersion)) {
        // Middle is bad, so the first bad version is at or before it
        highVersion = middleVersion;
      } else {
        // Middle is good, so the first bad version comes after it
        lowVersion = middleVersion + 1;
      }
    }

    return lowVersion;
  };
};
