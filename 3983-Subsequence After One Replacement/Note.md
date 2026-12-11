# 3983. Subsequence After One Replacement

You are given two strings `s` and `t` consisting of lowercase English letters.

You may choose at most one index in `s` and replace the character at that index with any lowercase English letter.

Return `true` if it is possible to make `s` a subsequence of `t`; otherwise, return `false`.

**Constraints:**

- `1 <= s.length, t.length <= 10^5`
- `s` and `t` consist only of lowercase English letters.

## 基礎思路

本題允許在 `s` 中至多替換一個字元，判斷是否能使 `s` 成為 `t` 的子序列。
由於兩字串長度皆可達 `10^5`，若逐一枚舉替換位置後再各自檢查子序列，將導致平方級的計算量，因此需要更有效率的策略。

在思考解法時，可掌握以下核心觀察：

- **長度是必要條件**：
  子序列的長度不可能超過原字串，若來源字串較長，必定無解。

- **替換一個字元等價於「該位置可匹配任意字元」**：
  若選定某位置進行替換，則問題轉化為：該位置之前的前綴能否匹配、之後的後綴能否匹配，且兩者在目標字串中之間至少留有一個空位供被替換的字元使用。

- **貪婪匹配能給出最寬鬆的邊界**：
  前綴由左至右貪婪匹配，可得到最早的結束位置；
  後綴由右至左貪婪匹配，可得到最晚的起始位置。兩者之間的空隙越大，越有機會容納被替換的字元，因此這兩個極端值即為最佳判斷依據。

- **前綴失配即可提前終止**：
  若某段前綴已無法在目標字串中匹配，則任何在其之後的替換點都必須先匹配此前綴，因此不可能成功。

依據以上特性，可以採用以下策略：

- **先以長度條件快速排除不可能的情況**。
- **由右至左預先計算每個後綴在目標字串中最晚可行的起始位置**。
- **由左至右推進前綴的貪婪匹配，並在每個位置檢查前綴結束處與下一段後綴起始處之間是否存在空位**，若存在即可回傳成功。
- **若整個來源字串無需替換即可匹配，同樣回傳成功**。

此策略僅需兩次線性掃描，即可涵蓋所有替換位置的判斷，兼顧正確性與效能。

## 解題步驟

### Step 1：取得長度並以長度條件快速排除

先取得兩字串的長度；若來源字串比目標字串更長，則不可能成為其子序列，直接回傳 `false`。

```typescript
const sourceLength = s.length;
const targetLength = t.length;

// 子序列的長度不可能超過包含它的字串
if (sourceLength > targetLength) {
  return false;
}
```

### Step 2：初始化後綴最晚起始位置表

建立 `suffixStart` 陣列，記錄每個後綴在 `t` 中仍能匹配的最晚起始索引。
預設為 `-1` 表示無法匹配；空後綴則設為 `targetLength`，代表它可從 `t` 的尾端之後開始。

```typescript
// suffixStart[i] = t 中仍能匹配 s[i..] 的最晚起始索引，若無法匹配則為 -1
const suffixStart = new Int32Array(sourceLength + 1).fill(-1);
suffixStart[sourceLength] = targetLength;
```

### Step 3：由右至左尋找每個字元在目標字串中的匹配位置

從 `s` 與 `t` 的尾端同時出發。對 `s` 中的每個字元，在 `t` 中向左尋找第一個相同的字元。這樣找到的位置即為該後綴最晚可行的匹配處。

```typescript
// 由右至左的貪婪匹配可得出每個後綴最晚可行的起始位置
let targetIndex = targetLength - 1;
for (let sourceIndex = sourceLength - 1; sourceIndex >= 0; sourceIndex--) {
  const sourceCode = s.charCodeAt(sourceIndex);
  while (targetIndex >= 0 && t.charCodeAt(targetIndex) !== sourceCode) {
    targetIndex--;
  }

  // ...
}
```

### Step 4：記錄後綴起始位置，或在無法匹配時提前結束

若 `t` 已被掃描完仍找不到匹配，代表此後綴及更長的後綴皆無法匹配，保持 `-1` 並結束迴圈。
否則記錄該後綴的最晚起始位置，並將 `t` 的指標再左移一格，供下一個字元使用。

```typescript
for (let sourceIndex = sourceLength - 1; sourceIndex >= 0; sourceIndex--) {
  // Step 3：在目標字串中向左尋找匹配字元

  if (targetIndex < 0) {
    break;
  }
  suffixStart[sourceIndex] = targetIndex;
  targetIndex--;
}
```

### Step 5：由左至右推進前綴，並檢查是否存在可替換的空位

以 `position` 表示目前前綴在 `t` 中匹配完成後的下一個位置，也就是最早的結束處。
對每個位置 `sourceIndex`，若 `position` 小於下一段後綴的最晚起始位置，代表前綴與後綴之間至少留有一個空位。
將 `s[sourceIndex]` 替換為該空位的字元即可成功，因此直接回傳 `true`。

```typescript
// 由左至右的貪婪匹配追蹤每個前綴最早的結束位置
let position = 0;
for (let sourceIndex = 0; sourceIndex < sourceLength; sourceIndex++) {
  // 已匹配的前綴與後綴之間存在空位：將 s[sourceIndex] 替換至該處
  if (position < suffixStart[sourceIndex + 1]) {
    return true;
  }

  // ...
}
```

### Step 6：將當前字元納入前綴的貪婪匹配

若當前位置無法作為替換點，則將 `s[sourceIndex]` 以原字元納入前綴，並在 `t` 中向右尋找最早的匹配位置。
若掃描至 `t` 的尾端仍找不到，代表前綴無法匹配。
之後的任何替換點都必須先匹配此前綴，因此直接回傳 `false`。
否則將指標移過已匹配的字元。

```typescript
for (let sourceIndex = 0; sourceIndex < sourceLength; sourceIndex++) {
  // Step 5：檢查前綴與後綴之間是否存在可替換的空位

  const sourceCode = s.charCodeAt(sourceIndex);
  while (position < targetLength && t.charCodeAt(position) !== sourceCode) {
    position++;
  }

  // 前綴無法匹配，且所有更早的替換點皆已失敗
  if (position === targetLength) {
    return false;
  }
  position++;
}
```

### Step 7：整個來源字串無需替換即可匹配

若迴圈完整結束，代表 `s` 的每個字元都已依序在 `t` 中匹配。此時不需任何替換即為子序列，回傳 `true`。

```typescript
// s 不需任何替換即可完整匹配
return true;
```

## 時間複雜度

- 設 $n$ 為 `s` 的長度、$m$ 為 `t` 的長度。
- 由右至左的匹配中，`t` 的指標只會單調左移，總計 $O(n + m)$。
- 由左至右的匹配中，`t` 的指標只會單調右移，總計 $O(n + m)$。
- 總時間複雜度為 $O(n + m)$。

> $O(n + m)$

## 空間複雜度

- 後綴最晚起始位置表需要長度為 $n + 1$ 的陣列。
- 其餘僅使用固定數量的變數。
- 總空間複雜度為 $O(n)$。

> $O(n)$
