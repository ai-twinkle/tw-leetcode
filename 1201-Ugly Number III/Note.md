# 1201. Ugly Number III

An ugly number is a positive integer that is divisible by `a`, `b`, or `c`.

Given four integers `n`, `a`, `b`, and `c`, return the `n^{th}` ugly number.

**Constraints:**

- `1 <= n, a, b, c <= 10^9`
- `1 <= a * b * c <= 10^18`
- It is guaranteed that the result will be in range `[1, 2 * 10^9]`.

## 基礎思路

本題要求找出第 `n` 個能被 `a`、`b` 或 `c` 其中之一整除的正整數。
由於 `n` 與各除數皆可高達 `10^9`，答案最大可達 `2 * 10^9`，若逐一枚舉每個正整數並判斷是否為醜數，計算量將過於龐大，因此需要更有效率的策略。

在思考解法時，可掌握以下核心觀察：

- **醜數個數隨數值單調不減**：
  對任意正整數 `x`，不超過 `x` 的醜數個數只會隨 `x` 增大而增加或維持不變，因此「第 `n` 個醜數」即為「醜數個數首次達到 `n` 的最小值」，可轉化為在數值範圍上的二分搜尋問題。

- **計數可由排容原理在常數時間內完成**：
  不超過 `x` 的倍數個數可直接以整除計算；三個集合的聯集大小則需加上各自倍數個數、扣除兩兩最小公倍數的倍數個數，再加回三者最小公倍數的倍數個數。

- **最小公倍數可能極大，但超出答案上界的部分毫無影響**：
  若某個最小公倍數已超過答案可能的上界，則其在搜尋範圍內的倍數個數必為零，因此即使該值因浮點精度不夠準確也不影響結果；若兩數的最小公倍數已超界，三者的最小公倍數也可直接視為無法達到。

- **搜尋範圍可事先收緊**：
  醜數個數不會超過三個除數各自倍數個數的總和，由此可推得下界；而最小除數的 `n` 倍必定已包含至少 `n` 個醜數，由此可推得上界，再與答案上界取較小者。

依據以上特性，可以採用以下策略：

- **先以輾轉相除法求出兩兩及三者的最小公倍數**，並對超界的情況做安全處理。
- **依據計數的上下界性質，預先收緊二分搜尋的範圍**。
- **在範圍內進行二分搜尋，每次以排容原理計算醜數個數**，找出使個數首次達到 `n` 的最小值。

此策略能將問題轉化為對數次數的常數時間計數，即使在極大的數值範圍下仍能高效求解。

## 解題步驟

### Step 1：處理輔助的最大公因數函數

求最小公倍數前需要先求最大公因數。此函數以迭代版的輾轉相除法，反覆以餘數取代較小的數，直到餘數為零為止。

```typescript
/**
 * 使用迭代式輾轉相除法計算最大公因數。
 * @param first - 第一個正整數
 * @param second - 第二個正整數
 * @returns 兩個輸入值的最大公因數
 */
function greatestCommonDivisor(first: number, second: number): number {
  while (second !== 0) {
    const remainder = first % second;
    first = second;
    second = remainder;
  }
  return first;
}
```

### Step 2：定義答案上界並計算兩兩之間的最小公倍數

先定義題目保證的答案上界，再以「先除後乘」的方式計算三組兩兩最小公倍數，以降低中間值過大的風險。
若某個最小公倍數超過上界，其在搜尋範圍內的倍數個數必為零，因此浮點誤差不會影響結果。

```typescript
const RESULT_LIMIT = 2e9;

// 兩兩之間的最小公倍數；任何超過上限的值貢獻皆為零，因此該處的浮點誤差無害
const lcmAB = a / greatestCommonDivisor(a, b) * b;
const lcmAC = a / greatestCommonDivisor(a, c) * c;
const lcmBC = b / greatestCommonDivisor(b, c) * c;
```

### Step 3：計算三者的最小公倍數

三者的最小公倍數必定不小於 `lcmAB`，因此只有在 `lcmAB` 未超過上界時才需要實際計算；否則將其設為 `Infinity`，使其倍數個數恆為零。

```typescript
// 三者的最小公倍數只有在 lcmAB 位於範圍內時才有意義；否則視為無法達到
let lcmABC = Infinity;
if (lcmAB <= RESULT_LIMIT) {
  lcmABC = lcmAB / greatestCommonDivisor(lcmAB, c) * c;
}
```

### Step 4：預先收緊二分搜尋的上下界

由於不超過 `x` 的醜數個數至多為 `x/a + x/b + x/c`，可反推出答案的下界，並確保其至少為 1；
又因最小除數的 `n` 倍必定已包含至少 `n` 個醜數，可作為上界，再與答案上界取較小者。

```typescript
// 緊密邊界：count(x) <= x/a + x/b + x/c 給出下界，而 count(n * min) >= n 給出上界
let low = Math.floor(n / (1 / a + 1 / b + 1 / c));
if (low < 1) {
  low = 1;
}
let high = Math.min(n * Math.min(a, b, c), RESULT_LIMIT);
```

### Step 5：二分搜尋並以排容原理計算醜數個數

透過 `while (low < high)` 在範圍內進行二分搜尋：
每一輪先取中點，再以排容原理計算不超過中點的醜數個數，即加上三個除數各自的倍數個數、扣除兩兩最小公倍數的倍數個數，再加回三者最小公倍數的倍數個數。

```typescript
// 二分搜尋使醜數個數達到 n 的最小值
while (low < high) {
  const middle = Math.floor((low + high) / 2);

  // 以排容原理計算不超過 middle 的 a、b 或 c 倍數個數
  const uglyCount =
    Math.floor(middle / a) + Math.floor(middle / b) + Math.floor(middle / c)
    - Math.floor(middle / lcmAB) - Math.floor(middle / lcmAC) - Math.floor(middle / lcmBC)
    + Math.floor(middle / lcmABC);

  // ...
}
```

### Step 6：依據醜數個數縮小搜尋範圍

若中點的醜數個數已達到 `n`，代表答案不大於中點，將上界收縮至中點；
否則答案必大於中點，將下界移至中點的下一個值。

```typescript
while (low < high) {
  // Step 5：取中點並以排容原理計算醜數個數

  if (uglyCount >= n) {
    high = middle;
  } else {
    low = middle + 1;
  }
}
```

### Step 7：回傳最終結果

當上下界相遇時，`low` 即為醜數個數首次達到 `n` 的最小值，也就是第 `n` 個醜數，直接回傳。

```typescript
return low;
```

## 時間複雜度

- 以 $m$ 表示答案上界 $2 \times 10^9$，以 $k$ 表示除數的最大值；
- 計算最大公因數共進行常數次，每次為 $O(\log k)$；
- 二分搜尋的範圍至多為 $m$，共進行 $O(\log m)$ 輪，每輪的排容計數為常數時間；
- 總時間複雜度為 $O(\log m + \log k)$。

> $O(\log m + \log k)$

## 空間複雜度

- 僅使用固定數量的變數儲存最小公倍數、搜尋邊界與計數結果；
- 無任何額外陣列或動態空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
