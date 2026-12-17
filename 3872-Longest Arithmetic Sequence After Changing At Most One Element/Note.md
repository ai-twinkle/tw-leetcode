# 3872. Longest Arithmetic Sequence After Changing At Most One Element

You are given an integer array `nums`.

A subarray is arithmetic if the difference between consecutive elements in the subarray is constant.

You can replace at most one element in `nums` with any integer. 
Then, you select an arithmetic subarray from `nums`.

Return an integer denoting the maximum length of the arithmetic subarray you can select.

**Constraints:**

- `4 <= nums.length <= 10^5`
- `1 <= nums[i] <= 10^5`

## 基礎思路

本題允許至多替換一個元素為任意整數，再從陣列中選出一段最長的等差子陣列。
由於陣列長度可達 $10^5$，必須以線性時間完成，不能枚舉所有替換位置與子陣列。

在思考解法時，可掌握以下核心觀察：

- **等差子陣列由相鄰差值決定**：
  一段子陣列是否等差，只取決於其中相鄰元素的差是否全部相同。因此可以預先算出「以每個位置結尾」與「以每個位置開頭」的最長等差連續段長度。

- **替換緊鄰元素必定能延長一段**：
  對任何一段等差連續段，只要它不是整個陣列，就能把緊鄰其後（或其前）的元素改成符合公差的值，使長度增加 1。
  所以答案至少是「最長等差連續段長度加一」，上限為陣列長度。

- **替換內部元素可以橋接兩段**：
  若把某個內部元素替換掉，使它恰好位於左右鄰居的正中間，就能讓左右兩段在同一公差下連接起來。這要求左右鄰居的差為偶數，橋接公差才會是整數。

- **橋接後須確認兩側公差一致**：
  左側連續段只有在原本的公差等於橋接公差時才能整段併入，否則只能保留左鄰居一個元素；右側亦同。

依據以上特性，可以採用以下策略：

- **由左至右計算每個位置結尾的最長等差段**，同時取得未替換時的最佳長度。
- **先以「延長一段」的方式更新答案**；若已可涵蓋整個陣列，直接回傳陣列長度。
- **由右至左計算每個位置開頭的最長等差段**。
- **枚舉每個內部位置作為被替換的橋接點**，檢查能否以整數公差銜接，並合併左右可延伸的長度來更新答案。

此策略只需數次線性掃描，即可涵蓋所有可能的最佳替換方式。

## 解題步驟

### Step 1：初始化長度與左右連續段陣列

取得陣列長度，並配置兩個陣列：一個記錄以各位置結尾的最長等差連續段長度，另一個記錄以各位置開頭的長度。

```typescript
const length = nums.length;
const leftRun = new Int32Array(length);
const rightRun = new Int32Array(length);
```

### Step 2：由左至右計算以各位置結尾的最長等差連續段

前兩個位置的長度分別固定為 1 與 2。從第三個位置起，若當前相鄰差等於前一組相鄰差，就延續前一段長度加一；
否則從長度 2 重新開始。同時記錄目前出現過的最長長度 `best`。

```typescript
// leftRun[i] = 以 i 結尾的最長等差連續段長度
leftRun[0] = 1;
leftRun[1] = 2;
let best = 2;
for (let index = 2; index < length; index++) {
  if (nums[index] - nums[index - 1] === nums[index - 1] - nums[index - 2]) {
    leftRun[index] = leftRun[index - 1] + 1;
  } else {
    leftRun[index] = 2;
  }
  if (leftRun[index] > best) {
    best = leftRun[index];
  }
}
```

### Step 3：以「替換緊鄰元素延長一段」更新答案

替換任一連續段緊鄰的元素，可使其長度加一。若延長後已能涵蓋整個陣列，直接回傳陣列長度；否則把 `best` 加一作為目前答案。

```typescript
// 替換任一連續段緊鄰的後一個（或前一個）元素，可使其長度增加 1
if (best + 1 >= length) {
  return length;
}
best += 1;
```

### Step 4：由右至左計算以各位置開頭的最長等差連續段

做法與左側對稱：最後兩個位置的長度固定為 1 與 2，往前逐一檢查相鄰差是否一致，一致則延續後一段長度加一，否則重設為 2。

```typescript
// rightRun[i] = 以 i 開頭的最長等差連續段長度
rightRun[length - 1] = 1;
rightRun[length - 2] = 2;
for (let index = length - 3; index >= 0; index--) {
  if (nums[index + 1] - nums[index] === nums[index + 2] - nums[index + 1]) {
    rightRun[index] = rightRun[index + 1] + 1;
  } else {
    rightRun[index] = 2;
  }
}
```

### Step 5：枚舉內部替換點並確認橋接公差為整數

逐一嘗試替換每個內部元素，使它位於左右鄰居的正中間。先計算左右鄰居的差 `span`；
若為奇數，橋接公差不是整數，直接跳過。否則取其一半作為橋接公差 `halfDifference`。

```typescript
// 嘗試替換內部元素，使其銜接左右兩個鄰居
for (let index = 1; index < length - 1; index++) {
  const span = nums[index + 1] - nums[index - 1];

  // 銜接後的公差必須為整數
  if ((span & 1) !== 0) {
    continue;
  }
  const halfDifference = span >> 1;

  // ...
}
```

### Step 6：判斷左右兩側可併入的連續段長度

左側預設只保留左鄰居本身（長度 1）。若左鄰居與再前一個元素的差恰為橋接公差，就能把以左鄰居結尾的整段併入。
右側同理，若右鄰居與再後一個元素的差符合橋接公差，就併入以右鄰居開頭的整段。

```typescript
for (let index = 1; index < length - 1; index++) {
  // Step 5：計算橋接公差並排除非整數情況

  // 僅當左側連續段的公差與銜接公差相同時，才併入左側連續段
  let leftPart = 1;
  if (index >= 2 && nums[index - 1] - nums[index - 2] === halfDifference) {
    leftPart = leftRun[index - 1];
  }

  // 僅當右側連續段的公差與銜接公差相同時，才併入右側連續段
  let rightPart = 1;
  if (index + 2 < length && nums[index + 2] - nums[index + 1] === halfDifference) {
    rightPart = rightRun[index + 1];
  }

  // ...
}
```

### Step 7：合併左右兩段與替換點，更新最佳答案

橋接後的總長度為左側長度、被替換的元素本身與右側長度之和；若超過目前最佳值，就更新答案。

```typescript
for (let index = 1; index < length - 1; index++) {
  // Step 5：計算橋接公差並排除非整數情況

  // Step 6：判斷左右兩側可併入的連續段長度

  const total = leftPart + 1 + rightPart;
  if (total > best) {
    best = total;
  }
}
```

### Step 8：回傳最終結果

所有替換方式都檢查完畢後，`best` 即為可選出的最長等差子陣列長度。

```typescript
return best;
```

## 時間複雜度

- 由左至右計算結尾連續段需 $O(n)$；
- 由右至左計算開頭連續段需 $O(n)$；
- 枚舉每個內部替換點，每次皆為常數時間操作，共 $O(n)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 需要兩個長度為 $n$ 的陣列，分別記錄左右連續段長度；
- 其餘僅使用固定數量的變數；
- 總空間複雜度為 $O(n)$。

> $O(n)$
