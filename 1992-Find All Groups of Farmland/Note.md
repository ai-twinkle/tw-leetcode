# 1992. Find All Groups of Farmland

You are given a 0-indexed `m x n` binary matrix `land` 
where a `0` represents a hectare of forested land and a `1` represents a hectare of farmland.

To keep the land organized, 
there are designated rectangular areas of hectares that consist entirely of farmland. 
These rectangular areas are called groups. 
No two groups are adjacent, 
meaning farmland in one group is not four-directionally adjacent to another farmland in a different group.

`land` can be represented by a coordinate system 
where the top left corner of land is `(0, 0)` and the bottom right corner of land is `(m-1, n-1)`. 
Find the coordinates of the top left and bottom right corner of each group of farmland. 
A group of farmland with a top left corner at `(r_1, c_1)` and a bottom right corner at `(r_2, c_2)` 
is represented by the 4-length array `[r_1, c_1, r_2, c_2]`.

Return a 2D array containing the 4-length arrays described above for each group of farmland in `land`. 
If there are no groups of farmland, return an empty array. 
You may return the answer in any order.

**Constraints:**

- `m == land.length`
- `n == land[i].length`
- `1 <= m, n <= 300`
- `land` consists of only `0`'s and `1`'s.
- Groups of farmland are rectangular in shape.

## 基礎思路

本題要求在一個由森林與農地組成的二元矩陣中，找出每一塊矩形農地群組的左上角與右下角座標。
題目保證每個群組都是完整矩形，且不同群組之間不會四方向相鄰。因此不需要一般的連通塊搜尋，只要抓住矩形的幾何特性，就能直接定位每個群組。

在思考解法時，可掌握以下核心觀察：

- **矩形群組可由兩個角點完全描述**：
  只要知道左上角，沿著頂邊向右延伸即可得到右邊界，沿著左邊向下延伸即可得到下邊界，不必走訪群組內部的每一格。

- **左上角具有唯一可辨識的特徵**：
  以列優先順序掃描時，每個群組最先遇到的農地格必定是它的左上角。由於群組互不相鄰，這個位置的上方與左方都不屬於任何農地群組。

- **已知群組的後續列會重複出現**：
  掃描到群組的第二列之後，仍會遇到屬於同一群組的農地格。這些格子不是新群組，若逐格處理會造成大量重複工作。

- **可依左邊界記錄群組跨度並整段跳過**：
  若每遇到一段農地就直接跳到該段的右邊界，那麼掃描過程中抵達的農地格必然是某段的左邊界。此時只要看上方是否也是農地，就能判斷這是新群組，還是既有群組的延續。對於延續的情況，可依記錄的右邊界整段跳過。

依據以上特性，可以採用以下策略：

- **以列優先順序掃描整個矩陣**，略過所有森林格。
- **遇到上方也是農地的左邊界時**，代表既有群組的延續，直接跳至該群組的右邊界。
- **遇到新的左上角時**，向右延伸找出右邊界，向下延伸找出下邊界，記錄群組座標並登記其跨度，再跳過頂列的其餘部分。

此策略讓每一格最多被少量次數觸及，能以線性於矩陣大小的時間找出所有群組。

## 解題步驟

### Step 1：初始化矩陣尺寸與結果容器

先取得矩陣的列數與欄數，並準備儲存所有群組座標的結果陣列。

```typescript
const rowCount = land.length;
const columnCount = land[0].length;
const groups: number[][] = [];
```

### Step 2：建立以左邊界欄為索引的右邊界表與前一列參照

使用 `rightEdgeByLeftColumn` 記錄每個群組在其左邊界欄上的右邊界位置，供後續列遇到延續群組時直接跳過。`previousRow` 保存上一列的資料，用來判斷某格上方是否為農地。

```typescript
// 對每個作為左邊界的欄，記錄目前穿過該欄的農地群組之右邊界
const rightEdgeByLeftColumn = new Int16Array(columnCount);

let previousRow: number[] | undefined = undefined;
```

### Step 3：逐列逐欄掃描並略過森林格

外層迴圈逐列處理，先取得當前列。內層迴圈逐欄檢查，遇到森林格（值為 `0`）直接略過。

```typescript
for (let row = 0; row < rowCount; row++) {
  const currentRow = land[row];

  for (let column = 0; column < columnCount; column++) {
    if (currentRow[column] === 0) {
      continue;
    }

    // ...
  }

  // ...
}
```

### Step 4：若為既有群組的延續則整段跳過

能抵達此處的農地格必定是某段農地的左邊界。若上一列同欄也是農地，代表這是已知群組的延續，此時依右邊界表將欄位直接跳至該群組的右邊界。

```typescript
for (let row = 0; row < rowCount; row++) {
  // Step 3：取得當前列

  for (let column = 0; column < columnCount; column++) {
    // Step 3：略過森林格

    // 能抵達此處的 1 必定是左邊界，因此若上方也是 1，代表這是已知群組的延續：直接跳過它
    if (previousRow !== undefined && previousRow[column] === 1) {
      column = rightEdgeByLeftColumn[column];
      continue;
    }

    // ...
  }

  // ...
}
```

### Step 5：從新的左上角向右延伸找出右邊界

若上方不是農地，則此格為新群組的左上角。沿著當前列向右延伸，直到下一格不再是農地或超出邊界，即可得到群組的右邊界欄。

```typescript
for (let row = 0; row < rowCount; row++) {
  // Step 3：取得當前列

  for (let column = 0; column < columnCount; column++) {
    // Step 3：略過森林格

    // Step 4：跳過既有群組的延續

    // 新的左上角：沿著當前列向右掃描以找出右邊界
    let rightColumn = column;
    while (rightColumn + 1 < columnCount && currentRow[rightColumn + 1] === 1) {
      rightColumn++;
    }

    // ...
  }

  // ...
}
```

### Step 6：沿著左邊界欄向下延伸找出下邊界

由於群組必為矩形，只要沿著左邊界欄向下延伸，直到下一列不再是農地或超出邊界，即可得到群組的下邊界列。

```typescript
for (let row = 0; row < rowCount; row++) {
  // Step 3：取得當前列

  for (let column = 0; column < columnCount; column++) {
    // Step 3：略過森林格

    // Step 4：跳過既有群組的延續

    // Step 5：向右找出右邊界

    // 沿著左邊界欄向下掃描以找出下邊界
    let bottomRow = row;
    while (bottomRow + 1 < rowCount && land[bottomRow + 1][column] === 1) {
      bottomRow++;
    }

    // ...
  }

  // ...
}
```

### Step 7：記錄群組並跳過頂列其餘部分

這一步做三件事：

- 將右邊界登記到右邊界表，供後續列遇到此群組時跳過。
- 將群組的左上角與右下角座標加入結果。
- 將欄位直接跳至右邊界，略過此群組頂列的其餘農地格。

```typescript
for (let row = 0; row < rowCount; row++) {
  // Step 3：取得當前列

  for (let column = 0; column < columnCount; column++) {
    // Step 3：略過森林格

    // Step 4：跳過既有群組的延續

    // Step 5：向右找出右邊界

    // Step 6：向下找出下邊界

    rightEdgeByLeftColumn[column] = rightColumn;
    groups.push([row, column, bottomRow, rightColumn]);

    // 跳過此群組頂列的其餘部分
    column = rightColumn;
  }

  // ...
}
```

### Step 8：更新前一列參照

當前列處理完畢後，將其設為前一列，供下一列判斷上方是否為農地。

```typescript
for (let row = 0; row < rowCount; row++) {
  // Step 3：取得當前列

  for (let column = 0; column < columnCount; column++) {
    // Step 3 ~ Step 7：掃描、跳過延續群組、定位並記錄新群組
  }

  previousRow = currentRow;
}
```

### Step 9：回傳所有群組座標

所有列掃描完成後，`groups` 已收集到每個農地群組的座標，直接回傳。

```typescript
return groups;
```

## 時間複雜度

- 外層掃描共 $m$ 列，每列的欄位推進因整段跳過而最多為 $O(n)$，合計 $O(m \cdot n)$。
- 每個群組向右延伸的成本等於其寬度，向下延伸的成本等於其高度。由於群組互不重疊，所有群組的延伸成本總和不超過 $O(m \cdot n)$。
- 總時間複雜度為 $O(m \cdot n)$。

> $O(m \cdot n)$

## 空間複雜度

- 右邊界表的長度為欄數，佔用 $O(n)$。
- 前一列參照僅保存引用，為常數空間。
- 不計輸出結果所佔用的空間。
- 總空間複雜度為 $O(n)$。

> $O(n)$
