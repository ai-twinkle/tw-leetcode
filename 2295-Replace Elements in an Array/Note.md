# 2295. Replace Elements in an Array

You are given a 0-indexed array `nums` that consists of `n` distinct positive integers. 
Apply `m` operations to this array, where in the `i^{th}` operation 
you replace the number `operations[i][0]` with `operations[i][1]`.

It is guaranteed that in the ith operation:

- `operations[i][0]` exists in nums.
- `operations[i][1]` does not exist in nums.

Return the array obtained after applying all the operations.

**Constraints:**

- `n == nums.length`
- `m == operations.length`
- `1 <= n, m <= 10^5`
- All the values of `nums` are distinct.
- `operations[i].length == 2`
- `1 <= nums[i], operations[i][0], operations[i][1] <= 10^6`
- `operations[i][0]` will exist in nums when applying the `i^{th}` operation.
- `operations[i][1]` will not exist in nums when applying the `i^{th}` operation.

## 基礎思路

本題要求對一個由相異正整數組成的陣列依序執行多次「以新值取代舊值」的操作，並回傳所有操作完成後的陣列。
由於陣列長度與操作次數最多皆可達 $10^5$，若每次操作都線性搜尋舊值所在位置，最壞情況將達 $10^{10}$ 次運算，無法接受。

在思考解法時，可掌握以下核心觀察：

- **操作的本質是「定位後覆寫」**：
  每次操作只需知道舊值目前位於陣列中的哪個位置，即可直接以新值覆寫，因此瓶頸完全在於「定位」的效率。

- **陣列元素始終保持相異**：
  題目保證舊值必定存在、新值必定不存在，因此任一時刻每個數值至多對應一個位置，「數值 → 位置」的對應關係始終是一對一的。

- **數值範圍有限且不大**：
  所有數值皆落在 $[1, 10^6]$ 之內，因此可以直接以數值本身作為索引，建立固定大小的直接定址表，取代雜湊表以獲得更穩定的常數時間查詢。

- **舊值被取代後不會再被查詢**：
  舊值一旦被替換，就不再存在於陣列中，後續操作也不會再以它作為查詢目標，因此不需要清除其在對照表中的紀錄。

依據以上特性，可以採用以下策略：

- **預先建立一張涵蓋所有可能數值的直接定址表**，記錄每個數值目前在陣列中的位置。
- **先掃描初始陣列，將每個數值的位置寫入對照表**。
- **依序處理每個操作：查出舊值的位置，讓新值接手該位置，並同步覆寫陣列內容**。

此策略讓每次操作都只需常數時間完成，整體效率僅與陣列長度和操作次數呈線性關係。

## 解題步驟

### Step 1：預先建立涵蓋所有可能數值的對照表

由於所有數值都介於 $1$ 到 $10^6$ 之間，可在模組載入時一次建立一張以數值為索引的對照表，用來記錄每個數值在陣列中的位置，供所有呼叫重複使用。

```typescript
// 數值到索引的查找表，涵蓋所有可能的數值（1..10^6），於模組載入時建立一次
const positionByValue = new Int32Array(1_000_001);
```

### Step 2：取得對照表參考與輸入長度

在主函數中，先以區域變數引用對照表，並記錄陣列長度與操作次數，方便後續迴圈使用。

```typescript
const lookup = positionByValue;
const numsLength = nums.length;
const operationCount = operations.length;
```

### Step 3：記錄初始陣列中每個數值的位置

掃描初始陣列，將每個數值所在的索引寫入對照表，建立「數值 → 位置」的對應關係。

```typescript
// 記錄每個初始數值所在的索引
for (let index = 0; index < numsLength; index++) {
  lookup[nums[index]] = index;
}
```

### Step 4：依序執行每個取代操作

逐一處理每個操作：先一次讀出舊值與新值，再由對照表查出舊值所在的位置，讓新值接手該位置的紀錄，並同步覆寫陣列中的元素。
舊值的紀錄不需清除，因為它之後不會再被查詢。

```typescript
for (let operationIndex = 0; operationIndex < operationCount; operationIndex++) {
  // 一次讀取該組操作，使外層陣列僅被索引一次
  const operation = operations[operationIndex];
  const oldValue = operation[0];
  const newValue = operation[1];

  // 新數值接手舊數值的位置；舊項目無需清除，因為之後不會再被讀取
  const targetIndex = lookup[oldValue];
  lookup[newValue] = targetIndex;
  nums[targetIndex] = newValue;
}
```

### Step 5：回傳操作完成後的陣列

所有操作都已在原陣列上就地完成，直接回傳即可。

```typescript
return nums;
```

## 時間複雜度

- 對照表於模組載入時只建立一次，不計入每次呼叫的成本；
- 建立初始位置對照需掃描陣列一次，為 $O(n)$；
- 每個操作皆以常數時間完成查詢與覆寫，共 $O(m)$；
- 總時間複雜度為 $O(n + m)$。

> $O(n + m)$

## 空間複雜度

- 對照表大小由數值上限 $V = 10^6$ 決定，為 $O(V)$，且與輸入規模無關；
- 其餘僅使用固定數量的變數，陣列採就地修改，不需額外配置；
- 總空間複雜度為 $O(V)$。

> $O(V)$
