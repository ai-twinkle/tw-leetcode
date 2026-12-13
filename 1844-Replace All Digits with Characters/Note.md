# 1844. Replace All Digits with Characters

You are given a 0-indexed string `s` that has lowercase English letters in its even indices and digits in its odd indices.

You must perform an operation `shift(c, x)`, where `c` is a character and `x` is a digit, 
that returns the xth character after `c`.

- For example, `shift('a', 5) = 'f'` and `shift('x', 0) = 'x'`.

For every odd index `i`, you want to replace the digit `s[i]` with the result of the `shift(s[i-1], s[i])` operation.

Return `s` after replacing all digits. 
It is guaranteed that `shift(s[i-1], s[i])` will never exceed `'z'`.

Note that `shift(c, x)` is not a preloaded function, but an operation to be implemented as part of the solution.

**Constraints:**

- `1 <= s.length <= 100`
- `s` consists only of lowercase English letters and digits.
- `shift(s[i-1], s[i]) <= 'z'` for all odd indices `i`.

## 基礎思路

本題給定一個字串，偶數位置為小寫字母、奇數位置為數字，需將每個數字替換為「前一個字母往後位移該數字距離」所得的字元，並回傳替換後的字串。
題目保證位移結果不會超過 `'z'`，因此不需處理越界或循環回繞。

在思考解法時，可掌握以下核心觀察：

- **字串天然以兩兩一組的結構排列**：
  每個數字必定緊接在一個字母之後，因此可將字串視為一連串「字母＋數字」的配對，每組配對彼此獨立。

- **位移本質為字元編碼的加法**：
  字母在編碼中是連續的，往後位移若干位等同於編碼值加上該數值；而數字字元的數值也可由其編碼減去零字元的編碼直接取得，無需任何字串轉換。

- **字串長度可能為奇數**：
  若長度為奇數，最後一個字母後方沒有對應的數字，需單獨保留。

- **字元與編碼的轉換可預先建表**：
  所有涉及的字元都位於 ASCII 範圍內，可預先建立編碼到單一字元字串的對照表，避免每次重複進行轉換。

依據以上特性，可以採用以下策略：

- **預先建立 ASCII 字元對照表**，讓編碼轉字元成為常數時間的查表動作。
- **以兩個字元為一組逐對處理**，保留原字母，並以編碼加法求出位移後的字元。
- **最後檢查長度奇偶性**，若有剩餘的單一字母則補回結果尾端。

此策略只需一次線性掃描即可完成所有替換，邏輯直接且高效。

## 解題步驟

### Step 1：預先建立 ASCII 字元對照表

建立一張長度為 128 的對照表，將每個 ASCII 編碼對應到其單一字元字串。此表僅建立一次，後續所有呼叫皆可重複使用，省去反覆轉換的成本。

```typescript
// 查找表：每個 ASCII 碼對應的單一字元字串，只建立一次並供每次呼叫重複使用
const ASCII_CHARACTER_TABLE: string[] = new Array(128);
for (let characterCode = 0; characterCode < 128; characterCode++) {
  ASCII_CHARACTER_TABLE[characterCode] = String.fromCharCode(characterCode);
}
```

### Step 2：定義數字零的字元編碼常數

數字字元的編碼減去 `'0'` 的編碼即為其數值，因此先將 `'0'` 的編碼定義為常數。

```typescript
// 字元 '0' 的字元碼，用於將數字字元碼轉換為其數值
const DIGIT_ZERO_CODE = 48;
```

### Step 3：初始化字串長度與結果容器

在主函數中，先取得字串長度，並準備一個空字串用來累積替換後的結果。

```typescript
const length = s.length;
let result = "";
```

### Step 4：逐對擷取字母並計算位移後的字元編碼

從索引 1 開始，每次處理一組「字母＋數字」配對。先取得前一位字母的編碼，再將其加上數字值，得到位移後字元的編碼。

```typescript
// 每次處理兩個字元，即一組字母／數字配對
let index = 1;
while (index < length) {
  const letterCode = s.charCodeAt(index - 1);

  // 位移後字元碼 = 字母字元碼 + 數字值，其中數字值 = 數字字元碼 - '0'
  const shiftedCode = letterCode + s.charCodeAt(index) - DIGIT_ZERO_CODE;

  // ...
}
```

### Step 5：將原字母與位移後字元加入結果並前進至下一組

透過對照表將原字母與位移後的編碼轉為字元，依序接到結果尾端，然後將索引前進兩位，處理下一組配對。

```typescript
while (index < length) {
  // Step 4：擷取字母並計算位移後的字元編碼

  result += ASCII_CHARACTER_TABLE[letterCode] + ASCII_CHARACTER_TABLE[shiftedCode];
  index += 2;
}
```

### Step 6：處理長度為奇數時剩餘的最後一個字母

若字串長度為奇數，最後一個字母沒有對應的數字，迴圈不會處理到它，需在此補回結果尾端。

```typescript
// 若長度為奇數，最後一個字母後方沒有數字
if ((length & 1) === 1) {
  result += ASCII_CHARACTER_TABLE[s.charCodeAt(length - 1)];
}
```

### Step 7：回傳最終結果

所有配對處理完畢後，`result` 即為替換完成的字串，直接回傳。

```typescript
return result;
```

## 時間複雜度

- 建立 ASCII 對照表為固定 128 次操作，屬常數時間；
- 主迴圈每次處理兩個字元，共掃描字串一次，為 $O(n)$；
- 每次查表與編碼運算皆為常數時間。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- ASCII 對照表大小固定為 128，屬常數空間；
- 結果字串長度與輸入相同，為 $O(n)$。
- 總空間複雜度為 $O(n)$。

> $O(n)$
