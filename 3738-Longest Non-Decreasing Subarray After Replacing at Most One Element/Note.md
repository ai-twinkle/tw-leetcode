# 3738. Longest Non-Decreasing Subarray After Replacing at Most One Element

You are given an integer array `nums`.

You are allowed to replace at most one element in the array with any other integer value of your choice.

Return the length of the longest non-decreasing subarray that can be obtained after performing at most one replacement.

An array is said to be non-decreasing if each element is greater than or equal to its previous one (if it exists).

**Constraints:**

- `1 <= nums.length <= 10^5`
- `-10^9 <= nums[i] <= 10^9`

## 基礎思路

本題要求在最多替換一個元素的前提下，找出可得到的最長非遞減子陣列長度。
由於陣列長度可達 $10^5$，若枚舉每個替換位置再重新掃描，計算量過大，因此需要一次線性掃描就能得出答案的策略。

在思考解法時，可掌握以下核心觀察：

- **替換值可任意選擇**：
  被替換的元素可以設成任何整數，因此只要它前後兩側的原始值本身滿足非遞減關係，就一定能找到一個值插在兩者之間；
  若它位於子陣列的端點，則只需配合單側即可。

- **以「結尾位置」劃分子問題**：
  任何最長子陣列都有一個結尾位置。若能在每個位置維護「以此處結尾」的各種最佳長度，就能在一次掃描中涵蓋所有可能的答案。

- **依替換發生的位置分類**：
  以某位置結尾、且使用了替換的子陣列，替換點只可能有三種情形：
  - 替換點就是結尾位置本身；
  - 替換點恰好是前一個位置；
  - 替換點在更早之前。

  三種情形分別可以由前一兩個位置的狀態推得。

- **長度很短時必定成立**：
  長度不超過 2 的陣列，透過一次替換必定能變為非遞減，可直接回傳其長度。

依據以上特性，可以採用以下策略：

- **以滾動狀態維護三種資訊**：
  - 不使用替換、分別以前一個與前兩個位置結尾的非遞減段長度；
  - 以前一個位置結尾、且替換發生在更早之前的最佳長度。
- **在每個位置依三種替換情形分別計算候選長度**，並以其中的最大值更新全域答案。
- **每輪結束後將狀態向前滾動一格**，使整體只需常數額外空間。

此策略能在單次線性掃描中考慮所有替換位置，兼顧正確性與效能。

## 解題步驟

### Step 1：處理長度過短的邊界情況

先取得陣列長度；若長度不超過 2，只要一次替換就必定能讓整個陣列非遞減，因此直接回傳長度即可。

```typescript
const length = nums.length;

// 長度為 1 或 2 的陣列，皆可透過一次替換變為非遞減
if (length <= 2) {
  return length;
}
```

### Step 2：初始化滾動狀態與答案

這一步準備四個變數：

- 以前兩個位置結尾、未使用替換的非遞減段長度；
- 以前一個位置結尾、未使用替換的非遞減段長度；
- 以前一個位置結尾、替換發生在更早之前的最佳長度；
- 目前的最佳答案。

```typescript
// 以 index - 2 結尾的非遞減段長度（未使用替換）
let previousPreviousRun = 1;
// 以 index - 1 結尾的非遞減段長度（未使用替換）
let previousRun = 1;
// 以 index - 1 結尾、index - 1 保持原值且替換發生在更早之前的最佳長度
let previousReplacedEarlier = 0;
let best = 1;
```

### Step 3：讀取當前元素並計算「替換當前元素」的候選長度

從第二個元素開始逐一掃描，每一輪先判斷前一個元素與當前元素是否非遞減。

接著考慮第一種情形：直接替換當前元素。此時可以讓它接在前一段非遞減序列之後，候選長度為前一段長度加一。

```typescript
for (let index = 1; index < length; index++) {
  const current = nums[index];
  const isAscending = nums[index - 1] <= current;

  // 情形 1：替換當前元素，使其接續在前一段非遞減序列之後
  const replacedCurrent = previousRun + 1;

  // ...
}
```

### Step 4：計算「替換發生在當前元素之前」的候選長度

此時當前元素保持原值，分兩種子情形：

- **替換前一個元素**：若前兩個位置的值不大於當前值，被替換的元素可以夾在兩者之間，以前兩個位置結尾的非遞減段就能整段接上，長度為該段長度加二；
  否則只能由被替換元素與當前元素組成長度 2 的子陣列。
- **替換點在更早之前**：若前一個元素與當前元素本身非遞減，就能把當前元素接在前一位置「已提早替換」的最佳子陣列之後，並與上一個子情形的結果取較大者。

```typescript
for (let index = 1; index < length; index++) {
  // Step 3：讀取當前元素並計算替換當前元素的候選長度

  // 情形 2a：替換 index - 1，使其介於 nums[index - 2] 與 current 之間
  let replacedEarlier = (index >= 2 && nums[index - 2] <= current) ? previousPreviousRun + 2 : 2;

  // 情形 2b：替換點位於更早之前，因此將當前元素接續在該視窗之後
  if (isAscending && previousReplacedEarlier + 1 > replacedEarlier) {
    replacedEarlier = previousReplacedEarlier + 1;
  }

  // ...
}
```

### Step 5：計算未替換的非遞減段長度並更新最佳答案

先求出以當前位置結尾、不使用替換的非遞減段長度：若與前一元素非遞減則延續，否則重新從 1 開始。

由於「替換當前元素」的候選長度必定不小於這個未替換長度，更新答案時只需比較兩種替換情形的候選值即可。

```typescript
for (let index = 1; index < length; index++) {
  // Step 3：讀取當前元素並計算替換當前元素的候選長度

  // Step 4：計算替換發生在當前元素之前的候選長度

  const currentRun = isAscending ? previousRun + 1 : 1;

  // replacedCurrent 必定 >= currentRun，因此不需另外檢查未替換的段長度
  if (replacedCurrent > best) {
    best = replacedCurrent;
  }
  if (replacedEarlier > best) {
    best = replacedEarlier;
  }

  // ...
}
```

### Step 6：將滾動狀態向前推進一格

本輪計算完成後，將各狀態依序往前位移，供下一個位置使用。

```typescript
for (let index = 1; index < length; index++) {
  // Step 3：讀取當前元素並計算替換當前元素的候選長度

  // Step 4：計算替換發生在當前元素之前的候選長度

  // Step 5：計算未替換的段長度並更新最佳答案

  // 將滾動狀態向前推進一個位置
  previousPreviousRun = previousRun;
  previousRun = currentRun;
  previousReplacedEarlier = replacedEarlier;
}
```

### Step 7：回傳最終結果

掃描完畢後，`best` 已記錄所有位置與替換情形中的最大長度，直接回傳。

```typescript
return best;
```

## 時間複雜度

- 陣列僅被線性掃描一次，每個位置只進行常數次比較與更新；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 僅使用固定數量的滾動狀態變數；
- 無任何額外陣列或動態空間；
- 總空間複雜度為 $O(1)$。

> $O(1)$
