function findFarmland(land: number[][]): number[][] {
  const rowCount = land.length;
  const columnCount = land[0].length;
  const groups: number[][] = [];

  // For each left-edge column, the right edge of the group currently passing through it
  const rightEdgeByLeftColumn = new Int16Array(columnCount);

  let previousRow: number[] | undefined = undefined;

  for (let row = 0; row < rowCount; row++) {
    const currentRow = land[row];

    for (let column = 0; column < columnCount; column++) {
      if (currentRow[column] === 0) {
        continue;
      }

      // Any 1 reached here is a left edge, so a 1 above means a known group continues: jump past it
      if (previousRow !== undefined && previousRow[column] === 1) {
        column = rightEdgeByLeftColumn[column];
        continue;
      }

      // New top-left corner: scan right along the current row to find the right edge
      let rightColumn = column;
      while (rightColumn + 1 < columnCount && currentRow[rightColumn + 1] === 1) {
        rightColumn++;
      }

      // Scan down the left column to find the bottom edge
      let bottomRow = row;
      while (bottomRow + 1 < rowCount && land[bottomRow + 1][column] === 1) {
        bottomRow++;
      }

      rightEdgeByLeftColumn[column] = rightColumn;
      groups.push([row, column, bottomRow, rightColumn]);

      // Skip the rest of this group's top row
      column = rightColumn;
    }

    previousRow = currentRow;
  }

  return groups;
}
