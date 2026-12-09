# 2301. Match Substring After Replacement

You are given two strings `s` and `sub`. 
You are also given a 2D character array mappings 
where `mappings[i] = [old_i, new_i]` indicates that you may perform the following operation any number of times:

- Replace a character `old_i` of `sub` with `new_i`.

Each character in sub cannot be replaced more than once.

Return `true` if it is possible to make `sub` a substring of `s` by replacing zero or more characters according to `mappings`. 
Otherwise, return `false`.

A substring is a contiguous non-empty sequence of characters within a string.

**Constraints:**

- `1 <= sub.length <= s.length <= 5000`
- `0 <= mappings.length <= 1000`
- `mappings[i].length == 2`
- `old_i != new_i`
- `s` and sub consist of uppercase and lowercase English letters and digits.
- `old_i` and `new_i` are either uppercase or lowercase English letters or digits.

## 基礎思路

本題要求判斷：在每個模式字元最多被替換一次的前提下，能否讓模式字串成為文字字串的某個連續子字串。
文字長度與模式長度皆可達 5000，若對每個起點逐一比對整段模式，最壞情況需要大量的字元比較，因此需要更有效率的匹配方式。

在思考解法時，可掌握以下核心觀察：

- **每個模式位置的可匹配字元集合是固定的**：
  由於每個字元最多只能替換一次，且替換不會連鎖，模式中某位置能與文字字元匹配的條件只有兩種：字元本身相同，或存在一條從該模式字元指向該文字字元的映射。
  這個條件與文字位置無關，可事先整理完成。

- **匹配狀態可以壓縮成位元集合**：
  掃描文字時，只需知道「模式的哪些前綴恰好在目前位置結尾完成匹配」。這組資訊可用一串位元表示，每個位元代表一個前綴長度。

- **狀態轉移可用位移與遮罩一次完成**：
  讀入新的文字字元後，所有存活的前綴各自向前延伸一位，再保留下一個模式字元允許與該文字字元匹配的前綴。
  這正是 Shift-And（Bitap）演算法的核心，能以字組為單位平行處理多個前綴。

- **模式過長時需以多個字組串接**：
  模式長度超過單一 32 位元整數時，需將位元集合拆成多個字組，位移時把每個字組的最高位元進位到下一個字組。

- **存活位元每步最多前進一個字組**：
  前綴每讀入一個字元只延伸一位，因此只需處理到目前最高非零字組的下一個字組即可，可省去大量無效運算。

依據以上特性，可以採用以下策略：

- **預先建立「字元 → 模式位置」的位元表**，再依映射關係擴充出「文字字元 → 可匹配的模式位置」的位元表。
- **逐字掃描文字並以多字組位移更新匹配狀態**，每一步注入新的起點，並以可匹配表過濾。
- **一旦代表完整模式的最終位元被設置，即可立即判定成功**；同時動態收縮需處理的字組範圍以提升效率。

此策略將逐一比對轉化為位元層級的平行運算，能在大型輸入下高效完成判斷。

## 解題步驟

### Step 1：計算字串長度與所需字組數

先取得模式與文字的長度，並計算以 32 位元為一個字組時，表示整段模式所需的字組數量。

```typescript
const subLength = sub.length;
const sourceLength = s.length;
const wordCount = (subLength + 31) >>> 5;
```

### Step 2：建立各字元在模式中出現位置的位元表

為每個字元配置 `wordCount` 個字組。走訪模式字串，把每個位置 `index` 對應到其字元所屬字組中的第 `index & 31` 個位元，記錄該字元在模式中出現的所有位置。

```typescript
// 當 sub[j] 等於該字元時，positionMask[character] 的第 j 個位元會被設為 1
const positionMask = new Int32Array(128 * wordCount);
for (let index = 0; index < subLength; index++) {
  positionMask[sub.charCodeAt(index) * wordCount + (index >>> 5)] |= 1 << (index & 31);
}
```

### Step 3：依映射關係建立可匹配位置表

先複製出位置表作為初始的可匹配表，代表字元本身相同即可匹配。接著對每條映射 `old -> new`，把 `old` 在模式中的所有位置併入 `new` 的可匹配表中，表示文字字元 `new` 也能匹配原本為 `old` 的模式位置。

```typescript
// 文字字元 t 能匹配 sub[j] 的條件為：sub[j] === t，或存在映射 sub[j] -> t
const matchMask = positionMask.slice();
for (let mappingIndex = 0; mappingIndex < mappings.length; mappingIndex++) {
  const sourceBase = mappings[mappingIndex][0].charCodeAt(0) * wordCount;
  const targetBase = mappings[mappingIndex][1].charCodeAt(0) * wordCount;
  for (let word = 0; word < wordCount; word++) {
    matchMask[targetBase + word] |= positionMask[sourceBase + word];
  }
}
```

### Step 4：初始化匹配狀態與輔助變數

建立多字組的匹配狀態，並預先算出最後一個字組的索引，以及代表「整段模式匹配完成」的最終位元。另以 `activeWordLimit` 記錄目前需要處理的字組上限，初始時只有第一個字組可能含有存活位元。

```typescript
const state = new Int32Array(wordCount);
const lastWord = wordCount - 1;
const finalBit = 1 << ((subLength - 1) & 31);
// 只需處理可能含有存活位元的字組；每一步位元最多前進一個字組
let activeWordLimit = 1;
```

### Step 5：逐字掃描文字並以多字組位移推進匹配狀態

對文字的每個位置，先取得該字元在可匹配表中的起始偏移。把 `carry` 設為 `1`，代表在此位置注入一個新的匹配起點。

接著在有效字組範圍內逐一處理：將狀態左移一位並接上前一字組的進位，再與可匹配表做位元且運算，只保留能延續的前綴。同時更新下一個字組的進位，並記錄最高的非零字組。

```typescript
for (let position = 0; position < sourceLength; position++) {
  const maskBase = s.charCodeAt(position) * wordCount;
  let carry = 1;
  let highestNonZero = -1;

  // 將 state 左移一位（跨多個字組，並攜帶最高位元），再以允許的位置進行過濾
  for (let word = 0; word < activeWordLimit; word++) {
    const value = state[word];
    const next = ((value << 1) | carry) & matchMask[maskBase + word];
    carry = value >>> 31;
    state[word] = next;
    if (next !== 0) {
      highestNonZero = word;
    }
  }

  // ...
}
```

### Step 6：檢查是否已完成整段模式的匹配

若最後一個字組中代表模式最末位置的位元被設置，表示整段模式已在目前位置結尾完成匹配，可立即回傳 `true`。

```typescript
for (let position = 0; position < sourceLength; position++) {
  // Step 5：計算當前字元的遮罩偏移並推進匹配狀態

  // 若模式的最後一個位元被設置，代表整個 sub 已在此位置結尾完成匹配
  if ((state[lastWord] & finalBit) !== 0) {
    return true;
  }

  // ...
}
```

### Step 7：動態調整下一輪需處理的字組範圍

存活位元每一步最多前進一個字組，因此下一輪只需處理到最高非零字組的下一個字組。若超出總字組數，則以總字組數為上限。

```typescript
for (let position = 0; position < sourceLength; position++) {
  // Step 5：計算當前字元的遮罩偏移並推進匹配狀態

  // Step 6：檢查是否已完成整段模式的匹配

  activeWordLimit = highestNonZero + 2;
  if (activeWordLimit > wordCount) {
    activeWordLimit = wordCount;
  }
}
```

### Step 8：掃描結束仍未匹配則回傳 false

若整段文字掃描完畢都未曾觸發最終位元，代表無法使模式成為文字的子字串，回傳 `false`。

```typescript
return false;
```

## 時間複雜度

- 設文字長度為 $n$、模式長度為 $m$、映射數量為 $k$，並令 $w = \lceil m / 32 \rceil$ 為字組數；
- 建立位置表需走訪模式一次，為 $O(m)$。字元集大小固定為 128，配置與複製表格為 $O(w)$；
- 處理映射時，每條映射需合併 $w$ 個字組，為 $O(k \cdot w)$；
- 掃描文字時，每個位置最多處理 $w$ 個字組，為 $O(n \cdot w)$；
- 總時間複雜度為 $O(m + (n + k) \cdot \lceil m / 32 \rceil)$。

> $O(m + (n + k) \cdot \lceil m / 32 \rceil)$

## 空間複雜度

- 位置表與可匹配表各需 $128 \cdot w$ 個字組，字元集大小為常數，故為 $O(w)$；
- 匹配狀態需 $w$ 個字組；
- 總空間複雜度為 $O(\lceil m / 32 \rceil)$。

> $O(\lceil m / 32 \rceil)$
