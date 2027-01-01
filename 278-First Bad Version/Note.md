# 278. First Bad Version

You are a product manager and currently leading a team to develop a new product. 
Unfortunately, the latest version of your product fails the quality check. 
Since each version is developed based on the previous version, all the versions after a bad version are also bad.

Suppose you have `n` versions `[1, 2, ..., n]` and you want to find out the first bad one, 
which causes all the following ones to be bad.

You are given an API `bool isBadVersion(version)` which returns whether `version` is bad. 
Implement a function to find the first bad version. 
You should minimize the number of calls to the API.

**Constraints:**

- `1 <= bad <= n <= 2^31 - 1`

## 基礎思路

本題要求在 `n` 個依序排列的版本中，找出第一個錯誤版本；
一旦某版本錯誤，其後所有版本皆為錯誤。
由於判斷版本好壞的 API 呼叫成本高，因此目標是盡量減少呼叫次數，而版本數上限高達 `2^31 - 1`，逐一檢查顯然不可行。

在思考解法時，可掌握以下核心觀察：

- **版本狀態具有單調性**：
  所有版本可被切分為「前段全為正常、後段全為錯誤」兩個連續區段，問題本質即為找出這兩段的分界點。

- **單次查詢即可排除一半候選**：
  任選一個版本查詢，若為錯誤，則答案必在該版本或其之前；若為正常，則答案必在其之後。每次查詢皆能確定捨棄其中一側。

- **答案必定存在於區間內**：
  題目保證至少有一個錯誤版本，因此只需不斷縮小候選區間，當區間僅剩一個版本時，該版本即為答案，無需額外驗證。

- **取中點時需留意數值範圍**：
  區間兩端相加可能超出 32 位元帶符號整數的表示範圍，計算中點時必須確保結果仍然精確。

依據以上特性，可以採用以下策略：

- **以二分搜尋在版本區間中尋找分界點**，每輪查詢中點版本的狀態。
- **依查詢結果收縮區間**：錯誤時保留中點並捨棄右側，正常時捨棄中點及其左側。
- **當區間收斂為單一版本時，即得第一個錯誤版本**。

此策略能以對數次數的 API 呼叫找出答案，達成呼叫次數最小化的要求。

## 解題步驟

### Step 1：說明外部提供的版本判斷 API

題目提供一個由外部定義的 API，可判斷指定版本是否為錯誤版本，後續的搜尋將完全依賴此 API 取得版本狀態。

```typescript
/**
 * knows API 定義於父類別 Relation 中。
 * isBadVersion(version: number): boolean {
 *     ...
 * };
 */
```

### Step 2：回傳搜尋函數並初始化搜尋區間

回傳一個接收版本總數 `n` 的搜尋函數。在函數內將搜尋區間設為 `[1, n]`，`lowVersion` 與 `highVersion` 分別代表候選區間的左右端點。

```typescript
/**
 * 在 [1, n] 範圍內以二分搜尋找出第一個錯誤版本。
 * @param n - 版本總數
 * @returns 第一個錯誤版本
 */
return function (n: number): number {
  let lowVersion = 1;
  let highVersion = n;

  // ...
};
```

### Step 3：以二分搜尋逐步縮小候選區間

當區間仍有兩個以上的候選時，持續執行以下流程：

- 先以無號右移計算中點。由於 `lowVersion + highVersion` 必小於 `2^32`，使用 `>>> 1` 可避免帶符號位移造成的溢位錯誤，確保中點精確。
- 若中點為錯誤版本，答案位於中點或其之前，將右端點收縮至中點。
- 若中點為正常版本，答案必在中點之後，將左端點移至中點的下一個版本。

```typescript
/**
 * 在 [1, n] 範圍內以二分搜尋找出第一個錯誤版本。
 * @param n - 版本總數
 * @returns 第一個錯誤版本
 */
return function (n: number): number {
  // Step 2：初始化搜尋區間

  // 持續縮小範圍直到只剩一個候選：該候選即為第一個錯誤版本
  while (lowVersion < highVersion) {
    // 使用無號位移可確保中點精確，因為 low + high 始終小於 2^32
    const middleVersion = (lowVersion + highVersion) >>> 1;

    if (isBadVersion(middleVersion)) {
      // 中點為錯誤版本，因此第一個錯誤版本位於中點或其之前
      highVersion = middleVersion;
    } else {
      // 中點為正常版本，因此第一個錯誤版本在其之後
      lowVersion = middleVersion + 1;
    }
  }

  // ...
};
```

### Step 4：區間收斂後回傳唯一候選

迴圈結束時 `lowVersion` 與 `highVersion` 重合。由於題目保證錯誤版本存在，此唯一候選即為第一個錯誤版本，直接回傳。

```typescript
/**
 * 在 [1, n] 範圍內以二分搜尋找出第一個錯誤版本。
 * @param n - 版本總數
 * @returns 第一個錯誤版本
 */
return function (n: number): number {
  // Step 2：初始化搜尋區間

  // Step 3：以二分搜尋縮小候選區間

  return lowVersion;
};
```

## 時間複雜度

- 每輪迴圈將候選區間縮小約一半，最多執行 $\lceil \log_2 n \rceil$ 輪；
- 每輪僅呼叫一次 API 並執行常數時間運算。
- 總時間複雜度為 $O(\log n)$。

> $O(\log n)$

## 空間複雜度

- 僅使用固定數量的變數記錄區間端點與中點；
- 無任何額外陣列或遞迴堆疊。
- 總空間複雜度為 $O(1)$。

> $O(1)$
