# 1961. Check If String Is a Prefix of Array

Given a string `s` and an array of strings `words`, 
determine whether `s` is a prefix string of `words`.

A string `s` is a prefix string of `words` if `s` can be made by concatenating the first `k` strings 
in `words` for some positive k no larger than `words.length`.

Return `true` if `s` is a prefix string of `words`, or `false` otherwise.

**Constraints:**

- `1 <= words.length <= 100`
- `1 <= words[i].length <= 20`
- `1 <= s.length <= 1000`
- `words[i]` and s consist of only lowercase English letters.

## 基礎思路

本題要求判斷字串 `s` 是否恰好等於字串陣列前若干個字串依序串接的結果。
由於只能取「最前面的連續若干個」字串，串接順序是固定的，問題可化簡為逐步累加並比對。

在思考解法時，可掌握以下核心觀察：

- **串接順序固定且只能取前綴**：
  候選結果只有「前 1 個、前 2 個、……、前 k 個」字串的串接，共有限個，且彼此為前綴關係，因此可以單向逐步累加。

- **長度單調遞增可作為終止依據**：
  每多串接一個字串，結果長度只會增加。
  一旦累積長度達到或超過目標長度，之後的串接只會更長，不可能再與目標相等，可立即停止。

- **最終只需一次比較即可涵蓋所有情況**：
  停止時的累積結果若與目標完全相等即為合法；
  若較長，代表最後一個字串無法剛好對齊邊界；若較短，代表所有字串用盡仍不足。
  這三種情況都能由單次相等比較判定。

依據以上特性，可以採用以下策略：

- **依序串接字串，直到累積長度不小於目標長度或字串用盡為止**。
- **最後以一次完整比較判斷累積結果是否恰好等於目標**。

此策略在達到目標長度後立即停止，不會做多餘的串接，並以單一比較統一處理所有邊界情況，簡潔且高效。

## 解題步驟

### Step 1：初始化目標長度與累積字串

先記錄目標字串的長度作為終止判斷依據，並準備一個空字串用來累積串接結果。

```typescript
const targetLength = s.length;
let concatenated = "";
```

### Step 2：依序串接字串，達到目標長度即停止

逐一將陣列中的字串接到累積結果尾端。每次串接後檢查累積長度，一旦不小於目標長度就跳出迴圈，因為再串接只會更長，不可能與目標相等。

```typescript
for (const word of words) {
  concatenated += word;

  // 一旦組出的字串長度至少等於目標長度即停止
  if (concatenated.length >= targetLength) {
    break;
  }
}
```

### Step 3：以單次比較判斷是否恰好相等

不論累積結果比目標長、短或等長，只要與目標完全相等即為合法前綴字串，其餘情況皆回傳 `false`。

```typescript
// 單一比較即可涵蓋相等、較長與較短三種情況
return concatenated === s;
```

## 時間複雜度

- 設 $n$ 為字串 `s` 的長度、$m$ 為 `words` 的長度；
- 每個字串長度至少為 1，迴圈最多執行 $\min(m, n)$ 次，累積長度最多為 $n$ 加上單一字串的長度上限，串接總量為 $O(n)$；
- 最終字串比較需 $O(n)$。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 累積字串的長度最多為 $n$ 加上單一字串的長度上限；
- 其餘僅使用固定數量的變數。
- 總空間複雜度為 $O(n)$。

> $O(n)$
