# 2104. Sum of Subarray Ranges

You are given an integer array `nums`. 
The range of a subarray of `nums` is the difference between the largest and smallest element in the subarray.

Return the sum of all subarray ranges of `nums`.

A subarray is a contiguous non-empty sequence of elements within an array.

**Constraints:**

- `1 <= nums.length <= 1000`
- `-10^9 <= nums[i] <= 10^9`

## 基礎思路

本題要求計算陣列所有子陣列的「範圍」總和，範圍定義為子陣列中最大值與最小值的差。陣列長度最多 1000，子陣列數量約為 $n^2 / 2$。
若逐一枚舉子陣列並維護極值，雖然可行，但仍有更精簡的線性做法。

在思考解法時，可掌握以下核心觀察：

- **總和可拆成兩部分獨立計算**：
  所有子陣列範圍的總和，等於「所有子陣列最大值的總和」減去「所有子陣列最小值的總和」，兩部分可分別求出。

- **以貢獻角度取代枚舉子陣列**：
  不必逐一檢視子陣列，而是反過來問：每個元素會在多少個子陣列中擔任最大值（或最小值）？其貢獻即為「元素值 × 擔任次數」。

- **擔任次數由左右邊界決定**：
  一個元素能擔任最小值的子陣列，左端點最遠可延伸到左側第一個比它小的元素之後，右端點最遠可延伸到右側第一個比它更小的元素之前。
  兩側可選位置數相乘，就是它擔任最小值的子陣列數量；最大值的情況對稱。

- **單調堆疊能同時找出左右邊界**：
  維護一個單調堆疊，當元素因新元素而被彈出時，新元素就是它的右邊界，堆疊中位於它下方的元素就是它的左邊界，可在彈出當下立即結算貢獻。

- **相等值需避免重複計算**：
  彈出條件採嚴格比較，讓相等值在一側視為邊界、另一側不視為邊界，確保每個子陣列的極值只被歸屬給唯一一個元素。

依據以上特性，可以採用以下策略：

- **同時維護遞增堆疊與遞減堆疊**，分別負責最小值與最大值的貢獻。
- **元素被彈出時立即結算貢獻**：最小值貢獻從總和中扣除，最大值貢獻加入總和。
- **掃描結束後，以陣列尾端作為右邊界清空兩個堆疊**，結算剩餘元素的貢獻。

此策略讓每個元素最多進出堆疊各一次，能在線性時間內求出答案。

## 解題步驟

### Step 1：初始化索引堆疊與累積結果

準備兩個以型別化陣列實作的索引堆疊：遞增堆疊用於結算最小值貢獻，遞減堆疊用於結算最大值貢獻。
兩者各搭配一個堆疊頂端指標，並以 `result` 累積最終答案。

```typescript
const length = nums.length;

// 以型別化陣列儲存的索引堆疊（n ≤ 1000，Int32 足以容納）
const minStack = new Int32Array(length);
const maxStack = new Int32Array(length);
let minTop = -1;
let maxTop = -1;
let result = 0;
```

### Step 2：以遞增堆疊結算最小值的貢獻

由左至右掃描每個元素。當目前元素比遞增堆疊頂端的元素還小時，頂端元素的右邊界就是目前位置，左邊界則是堆疊中它下方的元素（若無則為 `-1`）。
該元素擔任最小值的子陣列數量為 `(popped - left) * (index - popped)`，由於最小值在範圍中是被減去的一方，因此把其貢獻從 `result` 扣除。
結算完畢後，將目前索引推入堆疊。

```typescript
for (let index = 0; index < length; index++) {
  const current = nums[index];

  // 遞增堆疊：每個被彈出的元素，是 (popped - left) * (index - popped) 個子陣列的最小值
  while (minTop >= 0 && nums[minStack[minTop]] > current) {
    const popped = minStack[minTop--];
    const left = minTop >= 0 ? minStack[minTop] : -1;
    result -= nums[popped] * (popped - left) * (index - popped);
  }
  minStack[++minTop] = index;

  // ...
}
```

### Step 3：以遞減堆疊結算最大值的貢獻

在同一輪迭代中，對遞減堆疊做對稱處理：當目前元素比堆疊頂端的元素還大時，彈出頂端元素，並以相同方式求出它擔任最大值的子陣列數量。
由於最大值在範圍中是被加上的一方，因此把其貢獻加入 `result`，最後將目前索引推入堆疊。

```typescript
for (let index = 0; index < length; index++) {
  // Step 2：以遞增堆疊結算最小值的貢獻

  // 遞減堆疊：每個被彈出的元素，是 (popped - left) * (index - popped) 個子陣列的最大值
  while (maxTop >= 0 && nums[maxStack[maxTop]] < current) {
    const popped = maxStack[maxTop--];
    const left = maxTop >= 0 ? maxStack[maxTop] : -1;
    result += nums[popped] * (popped - left) * (index - popped);
  }
  maxStack[++maxTop] = index;
}
```

### Step 4：清空遞增堆疊，結算剩餘元素的最小值貢獻

掃描結束後，仍留在遞增堆疊中的元素，右側沒有比它們更小的元素，因此右邊界視為陣列長度 `length`。
依序彈出並扣除其最小值貢獻，相當於在陣列尾端放置一個哨兵，但無須真正複製陣列。

```typescript
// 以 length 作為右邊界清空兩個堆疊（相當於原始寫法的結尾哨兵，但無須複製陣列）
while (minTop >= 0) {
  const popped = minStack[minTop--];
  const left = minTop >= 0 ? minStack[minTop] : -1;
  result -= nums[popped] * (popped - left) * (length - popped);
}
```

### Step 5：清空遞減堆疊，結算剩餘元素的最大值貢獻

同理，遞減堆疊中剩餘的元素右側沒有比它們更大的元素，右邊界同樣為 `length`。依序彈出並加上其最大值貢獻。

```typescript
while (maxTop >= 0) {
  const popped = maxStack[maxTop--];
  const left = maxTop >= 0 ? maxStack[maxTop] : -1;
  result += nums[popped] * (popped - left) * (length - popped);
}
```

### Step 6：回傳最終結果

此時所有元素的最大值貢獻都已加入、最小值貢獻都已扣除，`result` 即為所有子陣列範圍的總和。

```typescript
return result;
```

## 時間複雜度

- 每個元素在遞增堆疊與遞減堆疊中各最多推入一次、彈出一次；
- 每次彈出時的貢獻結算皆為常數時間；
- 主迴圈與清空堆疊的總操作次數皆與陣列長度成正比。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 兩個索引堆疊各需長度為 $n$ 的型別化陣列；
- 其餘僅使用固定數量的變數。
- 總空間複雜度為 $O(n)$。

> $O(n)$
