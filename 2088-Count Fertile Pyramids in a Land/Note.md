# 2088. Count Fertile Pyramids in a Land

A farmer has a rectangular grid of land with `m` rows and `n` columns that can be divided into unit cells. 
Each cell is either fertile (represented by a `1`) or barren (represented by a `0`). 
All cells outside the grid are considered barren.

A pyramidal plot of land can be defined as a set of cells with the following criteria:

1. The number of cells in the set has to be greater than `1` and all cells must be fertile.
2. The apex of a pyramid is the topmost cell of the pyramid. 
   The height of a pyramid is the number of rows it covers. 
   Let `(r, c)` be the apex of the pyramid, and its height be `h`. 
   Then, the plot comprises of cells `(i, j)` where `r <= i <= r + h - 1` and `c - (i - r) <= j <= c + (i - r)`.

An inverse pyramidal plot of land can be defined as a set of cells with similar criteria:

1. The number of cells in the set has to be greater than 1 and all cells must be fertile.
2. The apex of an inverse pyramid is the bottommost cell of the inverse pyramid. 
   The height of an inverse pyramid is the number of rows it covers. 
   Let `(r, c)` be the apex of the pyramid, and its height be `h`. 
   Then, the plot comprises of cells `(i, j)` where `r - h + 1 <= i <= r` and `c - (r - i) <= j <= c + (r - i)`.

Some examples of valid and invalid pyramidal (and inverse pyramidal) plots are shown below. 
Black cells indicate fertile cells.

**Constraints:**

- `m == grid.length`
- `n == grid[i].length`
- `1 <= m, n <= 1000`
- `1 <= m * n <= 10^5`
- `grid[i][j]` is either `0` or `1`.

## 基礎思路

本題要求統計網格中所有「金字塔」與「倒金字塔」形狀的肥沃地塊數量。
每個地塊需由至少兩列組成，且涵蓋的所有格子皆須為肥沃。
網格總格數最多可達 `10^5`，若對每個頂點逐一嘗試所有高度並檢查整塊區域，成本將過高，因此需要能重用子問題結果的策略。

在思考解法時，可掌握以下核心觀察：

- **金字塔具有遞迴結構**：
  以某格為頂點的金字塔，其下一列的範圍恰好由正下方、左下方與右下方三格為頂點的金字塔共同覆蓋。
  因此，以某格為頂點的最大金字塔高度，等於這三個鄰格最大高度的最小值再加一。

- **最大高度即可推得地塊數量**：
  若某頂點的最大金字塔高度為 `h`，則高度 `2` 至 `h` 的金字塔皆合法，該頂點共貢獻 `h - 1` 個地塊。

- **兩種方向對稱**：
  倒金字塔只是將掃描方向由「由下往上」改為「由上往下」，可沿用同一套計算邏輯。

- **每列只依賴相鄰的一列**：
  狀態轉移只需參考前一列的結果，因此可用兩個一維緩衝區交替滾動，不必保存整張二維表格。

- **邊界可視為貧瘠格**：
  在緩衝區左右兩端各加一個恆為零的填充位置，即可自然處理超出網格的情況，省去邊界判斷。

依據以上特性，可以採用以下策略：

- **以動態規劃計算每格作為頂點時的最大高度**，並累加每格貢獻的地塊數。
- **使用兩個帶填充的一維緩衝區滾動更新**，將空間壓縮至單列大小。
- **分別以兩個掃描方向計算金字塔與倒金字塔**，最後將兩者數量相加。

此策略讓每個格子在每個方向上只被處理常數次，能高效完成統計。

## 解題步驟

### Step 1：輔助函數初始化掃描方向並以起始列作為 DP 起點

依據是否為倒金字塔決定起始列與掃描步進方向：一般金字塔由最底列往上掃，倒金字塔由最頂列往下掃。接著將起始列的值寫入前一列緩衝區（偏移一格以保留左側填充）。起始列中的每個肥沃格子，都可視為高度 1 的金字塔。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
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

  // 以起始列初始化 DP：每個肥沃格子皆為高度 1 的金字塔
  const startRow = grid[startRowIndex];
  for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
    previousRow[columnIndex + 1] = startRow[columnIndex];
  }

  // ...
}
```

### Step 2：沿掃描方向逐列推進，並將貧瘠格的高度設為 0

從起始列的下一列開始，沿掃描方向處理剩餘各列。對當前列的每個格子，若該格為貧瘠，就不可能成為任何金字塔的頂點，因此高度設為 0 並直接略過。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  // Step 1：初始化掃描方向並以起始列作為 DP 起點

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    const row = grid[rowIndex];

    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      if (row[columnIndex] === 0) {
        currentRow[columnIndex + 1] = 0;
        continue;
      }

      // ...
    }

    // ...
  }

  // ...
}
```

### Step 3：取出參考列中三個相鄰位置的最小高度

對於肥沃格子，從參考列取出左、中、右三個相鄰位置的高度，並求最小值。由於緩衝區兩端的填充位置恆為 0，這裡不需要任何邊界檢查。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  // Step 1：初始化掃描方向並以起始列作為 DP 起點

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    // Step 2：取得當前列並處理貧瘠格

    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      // Step 2：貧瘠格高度設為 0 並略過

      // 索引 0 與 columnCount + 1 的填充位置恆為 0，因此不需邊界檢查
      const left = previousRow[columnIndex];
      const middle = previousRow[columnIndex + 1];
      const right = previousRow[columnIndex + 2];
      let minimum = left < middle ? left : middle;
      if (right < minimum) {
        minimum = right;
      }

      // ...
    }

    // ...
  }

  // ...
}
```

### Step 4：更新當前格的最大高度並累加其貢獻的地塊數

當前格作為頂點時，最大金字塔高度為三鄰格最小高度加一。若最大高度為 `h`，則高度 2 至 `h` 的金字塔皆合法，共貢獻 `h - 1` 個地塊，也就是 `minimum` 個，將其累加至總數。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  // Step 1：初始化掃描方向並以起始列作為 DP 起點

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    // Step 2：取得當前列並處理貧瘠格

    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      // Step 2：貧瘠格高度設為 0 並略過

      // Step 3：取出三個相鄰位置的最小高度

      // 以此格為頂點、高度為 h 的金字塔，可貢獻 h - 1 個合法地塊（高度 2..h）
      currentRow[columnIndex + 1] = minimum + 1;
      total += minimum;
    }

    // ...
  }

  // ...
}
```

### Step 5：交換緩衝區，讓新計算的列成為下一輪的參考列

一整列處理完畢後，交換兩個緩衝區的參照。剛算好的列成為下一輪的參考列，舊的緩衝區則留給下一列覆寫，達到滾動陣列的效果。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  // Step 1：初始化掃描方向並以起始列作為 DP 起點

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    // Step 2：取得當前列並處理貧瘠格

    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      // Step 2：貧瘠格高度設為 0 並略過

      // Step 3：取出三個相鄰位置的最小高度

      // Step 4：更新高度並累加地塊數
    }

    // 交換緩衝區，讓剛計算完成的列成為下一輪的參考列
    const swapBuffer = previousRow;
    previousRow = currentRow;
    currentRow = swapBuffer;
  }

  // ...
}
```

### Step 6：回傳此方向的金字塔總數

所有列處理完畢後，`total` 即為此掃描方向上所有合法地塊的數量，直接回傳。

```typescript
/**
 * 使用帶填充列的滾動一維 DP，計算單一方向的金字塔數量。
 * @param grid 肥沃程度網格。
 * @param rowCount 列數。
 * @param columnCount 行數。
 * @param isInverse 為 true 時由上往下掃描（倒金字塔）；否則由下往上掃描。
 * @param previousRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @param currentRow 可重複使用、長度為 columnCount + 2 的填充緩衝區。
 * @returns 此方向上找到的金字塔數量。
 */
function countDirectionalPyramids(
  grid: number[][],
  rowCount: number,
  columnCount: number,
  isInverse: boolean,
  previousRow: Uint16Array,
  currentRow: Uint16Array
): number {
  // Step 1：初始化掃描方向並以起始列作為 DP 起點

  for (let rowIndex = startRowIndex + step, processed = 1; processed < rowCount; rowIndex += step, processed++) {
    // Step 2：取得當前列並處理貧瘠格

    // Step 3：取出三個相鄰位置的最小高度

    // Step 4：更新高度並累加地塊數

    // Step 5：交換緩衝區
  }

  return total;
}
```

### Step 7：取得網格尺寸並排除不可能形成金字塔的情況

在主函數中，先取得列數與行數。任何合法金字塔至少需要 2 列與 3 行，若網格尺寸不足，直接回傳 0。

```typescript
const rowCount = grid.length;
const columnCount = grid[0].length;

// 金字塔至少需要 2 列與 3 行才可能存在
if (rowCount < 2 || columnCount < 3) {
  return 0;
}
```

### Step 8：建立兩個帶填充的滾動緩衝區

配置兩個長度為行數加 2 的緩衝區，左右兩端的填充位置恆為 0，代表網格外的貧瘠格。

```typescript
// 帶填充的緩衝區讓左右邊界鄰居恆為 0（貧瘠）
const previousRow = new Uint16Array(columnCount + 2);
const currentRow = new Uint16Array(columnCount + 2);
```

### Step 9：由下往上掃描，計算一般金字塔數量

呼叫輔助函數並傳入非倒置模式，由最底列往上推進，計算所有一般金字塔的數量。

```typescript
const pyramidCount =
  countDirectionalPyramids(grid, rowCount, columnCount, false, previousRow, currentRow);
```

### Step 10：重置緩衝區後由上往下掃描，計算倒金字塔數量

前一次掃描會在緩衝區留下高度資料，因此先將兩個緩衝區清零，再以倒置模式呼叫輔助函數，由最頂列往下推進，計算所有倒金字塔的數量。

```typescript
// 在倒金字塔掃描前重置緩衝區，避免殘留的高度資料影響結果
previousRow.fill(0);
currentRow.fill(0);

const inversePyramidCount =
  countDirectionalPyramids(grid, rowCount, columnCount, true, previousRow, currentRow);
```

### Step 11：回傳兩種方向的地塊總數

將一般金字塔與倒金字塔的數量相加，即為最終答案。

```typescript
return pyramidCount + inversePyramidCount;
```

## 時間複雜度

- 每個掃描方向都會處理所有 $m \times n$ 個格子，每格只做常數次運算；
- 共有兩個掃描方向，緩衝區重置需 $O(n)$；
- 總時間複雜度為 $O(m \times n)$。

> $O(m \times n)$

## 空間複雜度

- 僅使用兩個長度為 $n + 2$ 的滾動緩衝區；
- 其餘皆為固定數量的變數；
- 總空間複雜度為 $O(n)$。

> $O(n)$
