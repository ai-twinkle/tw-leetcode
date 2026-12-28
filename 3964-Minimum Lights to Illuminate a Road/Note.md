# 3964. Minimum Lights to Illuminate a Road

You are given an integer array `lights` of length `n`, 
representing positions 0 through `n - 1` on a road.

For each position `i`:

- If `lights[i] = v`, where `v > 0`, there is a working bulb at position `i` 
  that illuminates every position from `max(0, i - v)` to `min(n - 1, i + v)`, inclusive.
- If `lights[i] = 0`, there is no working bulb at position `i`.

A position is visible if it is illuminated by at least one working bulb.

You may install additional bulbs at any positions. 
Each additional bulb installed at position `j` illuminates positions from `max(0, j - 1)` to `min(n - 1, j + 1)`, inclusive.

Return the minimum number of additional bulbs required to make every position on the road visible.

**Constraints:**

- `1 <= n == lights.length <= 10^5`
- `0 <= lights[i] <= n`

## 基礎思路

本題要求在一條道路上補裝最少數量的燈泡，使每個位置都至少被一個燈泡照亮。
既有的燈泡各自照亮一段連續區間，而每個新增燈泡固定照亮以自身為中心、長度為 3 的區間。

在思考解法時，可掌握以下核心觀察：

- **燈泡的照明本質為區間覆蓋**：
  每個既有燈泡都對應道路上的一段閉區間（需裁切至道路邊界內）。
  問題因此轉化為：在既有區間的基礎上，最少再加入幾段長度為 3 的區間，才能覆蓋整條道路。

- **同一左端點只需保留最遠的右端**：
  由左往右掃描時，從同一位置開始的多個區間中，只有延伸最遠者會影響覆蓋範圍，因此可依左端點預先彙整出最遠的右界。

- **由左而右維護已照亮的邊界**：
  掃描到某位置時，所有左端點不超過此位置的既有區間都可能覆蓋它。
  只需維護目前能延伸到的最遠邊界，即可判斷此位置是否已被照亮。

- **遇到第一個暗處時，新燈泡應盡量往右放**：
  此時左側位置皆已被照亮，而新燈泡必須照到這個暗處。
  將其放在暗處的右側一格，能在覆蓋暗處的前提下延伸得最遠，這是最佳的貪婪選擇。

依據以上特性，可以採用以下策略：

- **先將所有既有燈泡轉換為裁切後的區間，並依左端點記錄最遠右界**。
- **由左至右掃描道路，持續以從當前位置開始的區間延伸已照亮邊界**。
- **一旦遇到未被照亮的位置，就在其右側補裝一顆燈泡，並將照亮邊界推進三格**。

此策略只需兩次線性掃描，即可求得最少的補裝數量。

## 解題步驟

### Step 1：取得道路長度與最後一個位置

先記錄道路長度與最後一個位置的索引，供後續裁切區間邊界使用。

```typescript
const roadLength = lights.length;
const lastIndex = roadLength - 1;
```

### Step 2：建立以左端點索引的最遠右界表

`farthestEndByStart` 以區間左端點為索引，記錄從該處開始的燈泡所能照亮的最遠右邊界。
值以「右邊界 + 1」的半開形式儲存，`0` 表示該位置沒有任何區間起始。

```typescript
// farthestEndByStart[left] = （所有以 left 為左端點的燈泡中最遠的右邊界）+ 1，0 表示不存在
const farthestEndByStart = new Int32Array(roadLength);
```

### Step 3：逐一檢視既有燈泡並略過無燈泡的位置

走訪道路上的每個位置，取得其照明半徑。若半徑為 `0`，代表此處沒有可用的燈泡，直接略過。

```typescript
for (let position = 0; position < roadLength; position++) {
  const radius = lights[position];
  if (radius === 0) {
    continue;
  }

  // ...
}
```

### Step 4：裁切照亮區間並更新最遠右界

將燈泡的照亮範圍裁切至道路邊界內，得到左邊界與半開的右邊界。若此右邊界比該左端點目前記錄的值更遠，則更新之。

```typescript
for (let position = 0; position < roadLength; position++) {
  // Step 3：取得半徑並略過無燈泡的位置

  // 將照亮區間裁切至道路邊界內
  const leftEdge = position - radius < 0 ? 0 : position - radius;
  const rightEdgeExclusive = (position + radius > lastIndex ? lastIndex : position + radius) + 1;

  if (rightEdgeExclusive > farthestEndByStart[leftEdge]) {
    farthestEndByStart[leftEdge] = rightEdgeExclusive;
  }
}
```

### Step 5：初始化照亮邊界與補裝計數

`litUntilExclusive` 表示目前已照亮範圍的半開右邊界，`additionalBulbCount` 則累計需要補裝的燈泡數量。

```typescript
let litUntilExclusive = 0;
let additionalBulbCount = 0;
```

### Step 6：由左至右掃描並延伸已照亮的範圍

逐一走訪每個位置。若有既有燈泡的照亮區間從此處開始，且延伸得比目前邊界更遠，就以其更新照亮邊界。

```typescript
for (let position = 0; position < roadLength; position++) {
  // 若有燈泡的照亮區間從此處開始，則以其延伸已照亮範圍
  const candidateEnd = farthestEndByStart[position];
  if (candidateEnd > litUntilExclusive) {
    litUntilExclusive = candidateEnd;
  }

  // ...
}
```

### Step 7：遇到未照亮的位置時補裝燈泡

若當前位置已超出照亮邊界，代表此處是暗處。此時左側皆已照亮，將新燈泡裝在右側一格，可照亮當前位置起連續三格，使照亮範圍延伸到最遠。
因此補裝數加一，並將照亮邊界推進至當前位置之後第三格。

```typescript
for (let position = 0; position < roadLength; position++) {
  // Step 6：以從此處開始的區間延伸照亮範圍

  // 未照亮位置：在 position + 1 安裝燈泡，以照亮 position 至 position + 2
  if (position >= litUntilExclusive) {
    additionalBulbCount++;
    litUntilExclusive = position + 3;
  }
}
```

### Step 8：回傳補裝燈泡的總數

掃描完成後，整條道路皆已被照亮，回傳累計的補裝數量即為答案。

```typescript
return additionalBulbCount;
```

## 時間複雜度

- 建立最遠右界表需走訪道路一次，每個位置為常數時間；
- 貪婪掃描再走訪道路一次，每個位置同樣為常數時間；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 需要一個長度為 `n` 的最遠右界表；
- 其餘僅使用固定數量的變數；
- 總空間複雜度為 $O(n)$。

> $O(n)$
