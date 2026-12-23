# 2262. Total Appeal of A String

The appeal of a string is the number of distinct characters found in the string.

- For example, the appeal of `"abbca"` is `3` because it has `3` distinct characters: `'a'`, `'b'`, and `'c'`.

Given a string `s`, return the total appeal of all of its substrings.

A substring is a contiguous sequence of characters within a string.

**Constraints:**

- `1 <= s.length <= 10^5`
- `s` consists of lowercase English letters.

## 基礎思路

本題要求計算字串所有子字串的「吸引力」總和，而吸引力定義為子字串中相異字元的數量。
由於字串長度可達 $10^5$，子字串總數約為 $5 \times 10^9$，若逐一枚舉子字串再統計相異字元，必然無法在時限內完成，因此需要換個角度計算。

在思考解法時，可掌握以下核心觀察：

- **總和可改由「每個字元的貢獻」來累計**：
  與其對每個子字串計算相異字元數，不如反過來思考：每個位置上的字元，會讓多少個子字串的吸引力加一。

- **相異字元只需計算一次**：
  同一子字串中若某字母出現多次，只能貢獻 1。因此可約定只由該字母在子字串內「最左側的那次出現」負責貢獻，避免重複計算。

- **貢獻次數可由左右可選範圍相乘得到**：
  對某位置而言，若要讓它成為該字母在子字串中的首次出現，子字串左端只能落在「該字母前一次出現位置之後」到「此位置」之間；
  右端則可延伸到此位置之後的任一處。
  兩者的選擇數相乘，即為此位置的總貢獻。

- **只需記錄每個字母最近一次出現的位置**：
  字母種類固定為 26 個，掃描時維護每個字母的最近出現位置，就能即時算出左端的可選範圍。

依據以上特性，可以採用以下策略：

- **由左至右掃描字串一次**，對每個位置計算左端與右端的可選數量。
- **將兩者乘積累加進總和**，代表此位置字元對所有子字串吸引力的貢獻。
- **更新該字母的最近出現位置**，供後續相同字母計算左端範圍。

此策略只需一次線性掃描與固定大小的輔助空間，就能求出所有子字串的吸引力總和。

## 解題步驟

### Step 1：取得字串長度

先取得字串長度，後續計算每個位置右端可延伸的範圍時會用到。

```typescript
const length = s.length;
```

### Step 2：初始化字母最近出現位置與累加器

使用長度為 26 的陣列記錄每個字母最近一次出現的位置，初始值為 `-1`，代表尚未出現。同時準備累加總吸引力的變數。

```typescript
// 記錄每個字母上一次出現的位置，初始為 -1 表示尚未出現
const lastPosition = new Int32Array(26).fill(-1);

let totalAppeal = 0;
```

### Step 3：逐位計算左端與右端的可選數量

逐一掃描每個位置，先將字元轉為字母索引。若要讓此位置成為該字母在子字串中的首次出現，
左端只能落在前一次出現位置之後至目前位置之間，共 `index - lastPosition[letterIndex]` 種選擇。
右端可延伸至字串尾端的任一位置，共 `length - index` 種選擇。

```typescript
for (let index = 0; index < length; index++) {
  const letterIndex = s.charCodeAt(index) - 97;

  // 以此位置作為該字母「首次出現」的子字串：左端可選範圍
  const leftChoices = index - lastPosition[letterIndex];

  // 右端可延伸至字串尾端的任一位置
  const rightChoices = length - index;

  // ...
}
```

### Step 4：累加貢獻並更新最近出現位置

左右可選數量相乘，就是此位置字元讓吸引力加一的子字串數量，將其累加進總和。接著把該字母的最近出現位置更新為目前位置，供之後相同字母計算左端範圍。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：計算左端與右端的可選數量

  // 累加此字元對所有子字串吸引力的貢獻
  totalAppeal += leftChoices * rightChoices;

  // 更新該字母最近一次出現的位置
  lastPosition[letterIndex] = index;
}
```

### Step 5：回傳總吸引力

所有位置的貢獻都已累加完成，直接回傳結果。

```typescript
return totalAppeal;
```

## 時間複雜度

- 字串僅掃描一次，每個位置只進行常數次運算；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 只使用固定大小為 26 的陣列記錄字母最近出現位置；
- 其餘皆為常數個變數；
- 總空間複雜度為 $O(1)$。

> $O(1)$
