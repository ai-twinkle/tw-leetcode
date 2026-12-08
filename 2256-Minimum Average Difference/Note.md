# 2256. Minimum Average Difference

You are given a 0-indexed integer array `nums` of length `n`.

The average difference of the index `i` is the absolute difference between 
the average of the first `i + 1` elements of `nums` and the average of the last `n - i - 1` elements. 
Both averages should be rounded down to the nearest integer.

Return the index with the minimum average difference. 
If there are multiple such indices, return the smallest one.

Note:

- The absolute difference of two numbers is the absolute value of their difference.
- The average of `n` elements is the sum of the `n` elements divided (integer division) by `n`.
- The average of `0` elements is considered to be `0`.

**Constraints:**

- `1 <= nums.length <= 10^5`
- `0 <= nums[i] <= 10^5`

## 基礎思路

本題要求對每個索引計算「前段平均」與「後段平均」的絕對差，兩者皆向下取整，並回傳差值最小的索引；
若有多個索引並列最小，需回傳最小的那一個。
由於陣列長度可達 $10^5$，若每個索引都重新加總前後兩段，將產生平方級的計算量，因此需要更有效率的做法。

在思考解法時，可掌握以下核心觀察：

- **前後兩段之和互補**：
  只要事先求得整體總和，並在掃描過程中維護前綴和，就能以「總和減去前綴和」立即得到後綴和，不需重複加總。

- **數值範圍超出 32 位元但仍可精確表示**：
  總和最大約為 $10^{10}$，超過 32 位元整數的範圍，因此向下取整時不能依賴 32 位元截斷技巧；
  但此量級仍在雙精度浮點數可精確表示的範圍內，不會產生誤差。

- **最後一個索引是特殊情況**：
  最後一個索引的後段沒有任何元素，平均視為 `0`，且此時除數為零，必須與一般索引分開處理。

- **平手時保留最早出現的索引**：
  只在差值嚴格變小時才更新答案，便能自然保留最小索引；而差值為 `0` 已是最低可能值，一旦出現即可提前結束。

依據以上特性，可以採用以下策略：

- **先一次掃描求出整體總和**。
- **再一次掃描所有非最後索引**，邊累加前綴和邊算出前後兩段的平均與差值，並以嚴格比較更新最佳答案，遇到差值為零時立即回傳。
- **最後單獨檢查最後一個索引**，只有在它嚴格優於目前最佳答案時才採用。

此策略只需兩次線性掃描與常數額外空間，即可正確求得答案。

## 解題步驟

### Step 1：初始化陣列長度與最後索引

先取得陣列長度，並記錄最後一個索引，供後續區分一般索引與後段為空的特殊索引使用。

```typescript
const length = nums.length;
const lastIndex = length - 1;
```

### Step 2：計算整體總和

一次掃描整個陣列求得總和，後續可用「總和減去前綴和」快速取得任一位置的後綴和。由於總和最大約為 $10^{10}$，仍可在雙精度浮點數中精確表示。

```typescript
// 總和最多為 10^10，在雙精度浮點數中仍可精確表示
let totalSum = 0;
for (let index = 0; index < length; index++) {
  totalSum += nums[index];
}
```

### Step 3：初始化前綴和與最佳答案紀錄

準備前綴和累加器，並記錄目前最佳索引與最小差值。最小差值先設為極大值，確保第一次比較必定會更新。

```typescript
let prefixSum = 0;
let bestIndex = 0;
let bestDifference = Number.MAX_SAFE_INTEGER;
```

### Step 4：逐一掃描非最後索引並計算前後兩段平均

迴圈只走到最後一個索引之前，確保後段元素數量永遠不為零。每一輪先將當前元素加入前綴和，再分別計算前段與後段的向下取整平均。由於和可能超出 32 位元範圍，必須使用 `Math.floor` 而非 `| 0`。

```typescript
// 掃描除最後一個以外的所有索引，使後段元素數量永不為零
for (let index = 0; index < lastIndex; index++) {
  prefixSum += nums[index];

  // 由於總和可能超過 32 位元範圍，必須使用 Math.floor，而不能使用 `| 0`
  const leftAverage = Math.floor(prefixSum / (index + 1));
  const rightAverage = Math.floor((totalSum - prefixSum) / (lastIndex - index));

  // ...
}
```

### Step 5：計算兩段平均的絕對差

將前段平均減去後段平均，若結果為負則取其相反數，得到絕對差值。

```typescript
for (let index = 0; index < lastIndex; index++) {
  // Step 4：累加前綴和並計算前後兩段平均

  let difference = leftAverage - rightAverage;
  if (difference < 0) {
    difference = -difference;
  }

  // ...
}
```

### Step 6：以嚴格比較更新最佳答案，差值為零時提前回傳

只有在差值嚴格小於目前最佳值時才更新，以確保平手時保留最早的索引。由於差值為 `0` 已是最低可能值，且此時的索引必為最早達成者，可直接回傳。

```typescript
for (let index = 0; index < lastIndex; index++) {
  // Step 4：累加前綴和並計算前後兩段平均

  // Step 5：計算兩段平均的絕對差

  // 使用嚴格比較，以便在平手時保留最早的索引
  if (difference < bestDifference) {
    bestDifference = difference;
    bestIndex = index;

    // 零是可能的最小差值，因此這就是最早的最佳答案
    if (difference === 0) {
      return index;
    }
  }
}
```

### Step 7：單獨檢查最後一個索引

最後一個索引的後段為空，其平均視為 `0`，因此差值即為整體平均。由於它是最大的索引，只有在嚴格優於目前最佳差值時才能勝出。

```typescript
// 最後一個索引的後段為空，因此只有在嚴格更佳時才會勝出
if (Math.floor(totalSum / length) < bestDifference) {
  return lastIndex;
}
```

### Step 8：回傳最佳索引

若最後一個索引未勝出，則回傳掃描過程中記錄的最佳索引。

```typescript
return bestIndex;
```

## 時間複雜度

- 計算整體總和需一次線性掃描，為 $O(n)$；
- 主迴圈對每個非最後索引進行常數次運算，為 $O(n)$；
- 最後一個索引的檢查為常數時間。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 僅使用固定數量的變數；
- 無任何額外陣列或動態空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
