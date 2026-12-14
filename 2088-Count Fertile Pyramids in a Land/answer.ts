/**
 * Counts one direction of pyramids using a rolling 1-D DP over padded rows.
 * @param grid The fertility grid.
 * @param rowCount Number of rows.
 * @param columnCount Number of columns.
 * @param isInverse When true, scans top-down (inverse pyramids); otherwise bottom-up.
 * @param previousRow Reusable padded buffer of length columnCount + 2.
 * @param currentRow Reusable padded buffer of length columnCount + 2.
 * @returns The number of pyramids found in this direction.
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  let total = 0;
  const startRowIndex = isInverse ? 0 : rowCount - 1;
  const step = isInverse ? 1 : -1;

  // Seed the DP with the starting row: each fertile cell is a pyramid of height 1
  const startRow = grid[startRowIndex];
  for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
    previousRow[columnIndex + 1] = startRow[columnIndex];
  }

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    const row = grid[rowIndex];

    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      if (row[columnIndex] === 0) {
        currentRow[columnIndex + 1] = 0;
        continue;
      }

      // Padding at index 0 and columnCount + 1 is always 0, so no bound checks are needed
      const left = previousRow[columnIndex];
      const middle = previousRow[columnIndex + 1];
      const right = previousRow[columnIndex + 2];
      let minimum = left < middle ? left : middle;
      if (right < minimum) {
        minimum = right;
      }

      // A pyramid of height h at this apex contributes h - 1 valid plots (heights 2..h)
      currentRow[columnIndex + 1] = minimum + 1;
      total += minimum;
    }

    // Swap buffers so the freshly computed row becomes the reference row
    const swapBuffer = previousRow;
    previousRow = currentRow;
    currentRow = swapBuffer;
  }

  return total;
}

/**
 * Counts all pyramidal and inverse pyramidal plots in the grid.
 * @param grid Grid where 1 is fertile and 0 is barren.
 * @returns Total number of pyramidal and inverse pyramidal plots.
 */
function countPyramids(grid: number[][]): number {
  const rowCount = grid.length;
  const columnCount = grid[0].length;

  // A pyramid needs at least 2 rows and 3 columns to exist
  if (rowCount < 2 || columnCount < 3) {
    return 0;
  }

  // Padded buffers keep both border neighbors permanently at 0 (barren)
  const previousRow = new Uint16Array(columnCount + 2);
  const currentRow = new Uint16Array(columnCount + 2);

  const pyramidCount =
    countDirectionalPyramids(grid, rowCount, columnCount, false, previousRow, currentRow);

  // Reset buffers before the inverse pass so no stale heights leak through
  previousRow.fill(0);
  currentRow.fill(0);

  const inversePyramidCount =
    countDirectionalPyramids(grid, rowCount, columnCount, true, previousRow, currentRow);

  return pyramidCount + inversePyramidCount;
}
