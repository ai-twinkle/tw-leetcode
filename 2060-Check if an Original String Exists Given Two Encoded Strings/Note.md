# 2060. Check if an Original String Exists Given Two Encoded Strings

An original string, consisting of lowercase English letters, can be encoded by the following steps:

- Arbitrarily split it into a sequence of some number of non-empty substrings.
- Arbitrarily choose some elements (possibly none) of the sequence, and replace each with its length (as a numeric string).

Concatenate the sequence as the encoded string.
-  For example, one way to encode an original string `"abcdefghijklmnop"` might be:

- Split it as a sequence: `["ab", "cdefghijklmn", "o", "p"]`.
- Choose the second and third elements to be replaced by their lengths, respectively.
  The sequence becomes `["ab", "12", "1", "p"]`.
- Concatenate the elements of the sequence to get the encoded string: `"ab121p"`.

Given two encoded strings `s1` and `s2`, consisting of lowercase English letters and digits `1-9` (inclusive),
return `true` if there exists an original string that could be encoded as both `s1` and `s2`.
Otherwise, return `false`.

Note: The test cases are generated such that the number of consecutive digits in `s1` and `s2` does not exceed `3`.

**Constraints:**

- `1 <= s1.length, s2.length <= 40`
- `s1` and `s2` consist of digits `1-9` (inclusive), and lowercase English letters only.
- The number of consecutive digits in `s1` and `s2` does not exceed `3`.

## 基礎思路

本題給定兩個編碼字串，其中的數字代表「任意一段長度等於該數值的原始子字串」。要判斷是否存在同一個原始字串，能同時被編碼成這兩個字串。
難點在於：連續數字可以拆成不同的數值（例如 `"12"` 可視為 12，也可視為 1 與 2），而且數字所代表的內容未知，只知道長度。

在思考解法時，可掌握以下核心觀察：

- **數字本質上是「萬用長度」**：
  數字不代表具體字母，只代表一段待填補的長度。因此不必知道實際內容，只需追蹤兩側目前「已消耗的萬用長度差」。

- **比對過程可化為狀態轉移**：
  任一時刻的比對進度，可由「兩字串各自處理到的位置」與「兩側萬用長度的差值」完整描述。只要差值不為零，落後的一方就必須繼續消耗字元來追上。

- **只讓落後的一方展開數字**：
  若規定只有落後（或持平）的一方能展開數字，差值的絕對值永遠不會超過出現過的最大數值。如此一來，狀態空間有明確且很小的上界。

- **字母可以填補對方的萬用長度**：
  當一方有尚未消耗的萬用長度時，另一方的字母可直接填入其中一格，使差值往零靠近；只有在差值為零、兩側都位於字母時，才需要嚴格比對字母是否相同。

- **大量狀態會被重複抵達**：
  不同的數字拆分方式可能走到相同的狀態。由於狀態一旦失敗，之後再抵達也必然失敗，可用記憶化避免重複搜尋。

依據以上特性，可以採用以下策略：

- **先預處理字元並找出最大的連續數值**，以此界定差值的範圍，並配置一張扁平的拜訪紀錄表。
- **以深度優先搜尋遍歷「兩側位置 + 長度差」的狀態**，並對每個狀態只搜尋一次。
- **依優先順序處理轉移**：先讓落後側展開所有可能的數字拆分；其次在差值為零時比對字母；最後讓落後側以字母填補對方的萬用長度。
- **當兩字串同時處理完畢且差值為零時**，即代表存在共同的原始字串。

此策略將看似指數級的拆分組合，壓縮為有限的狀態圖搜尋，能高效且正確地完成判斷。

## 解題步驟

### Step 1：初始化長度、字元碼陣列與數值追蹤變數

先取得兩字串的長度，並配置 `Uint8Array` 存放字元碼，讓之後的搜尋不必反覆做字串索引。
同時準備 `maxNumber` 記錄出現過的最大連續數值，以及 `runValue` 累積目前連續數字的值。

```typescript
const length1 = s1.length;
const length2 = s2.length;

// 一次轉換為字元碼，讓熱迴圈避免字串索引
const codes1 = new Uint8Array(length1);
const codes2 = new Uint8Array(length2);
let maxNumber = 0;
let runValue = 0;
```

### Step 2：掃描 `s1`，轉換字元碼並記錄最大連續數值

逐一讀取 `s1` 的字元碼並存入陣列。若為數字（字元碼小於 `97`），就將其接到目前的連續數值後方，並更新最大值；若為字母，則重設連續數值。

```typescript
for (let index = 0; index < length1; index++) {
  const code = s1.charCodeAt(index);
  codes1[index] = code;
  if (code < 97) {
    runValue = runValue * 10 + code - 48;
    if (runValue > maxNumber) {
      maxNumber = runValue;
    }
  } else {
    runValue = 0;
  }
}
```

### Step 3：掃描 `s2`，轉換字元碼並記錄最大連續數值

先重設連續數值，再以相同方式處理 `s2`，讓 `maxNumber` 成為兩字串中最大的連續數值。

```typescript
runValue = 0;
for (let index = 0; index < length2; index++) {
  const code = s2.charCodeAt(index);
  codes2[index] = code;
  if (code < 97) {
    runValue = runValue * 10 + code - 48;
    if (runValue > maxNumber) {
      maxNumber = runValue;
    }
  } else {
    runValue = 0;
  }
}
```

### Step 4：依差值上界配置扁平化的拜訪紀錄表

因為只有落後側會展開數字，差值的範圍落在 `[-maxNumber, maxNumber]`。
以 `offset` 把差值平移成非負索引，再將「`s1` 位置 × `s2` 位置 × 差值」三維狀態壓平成一維的 `visited` 陣列。

```typescript
// 只有落後的一方會展開數字，因此 |difference| 不會超過最大數字
const offset = maxNumber;
const differenceWidth = 2 * maxNumber + 1;
const rowWidth = (length2 + 1) * differenceWidth;
const visited = new Uint8Array((length1 + 1) * rowWidth);
```

### Step 5：在搜尋函數中進行狀態去重與終止判定

`search` 以 `(index1, index2, difference)` 描述一個狀態。
先計算該狀態在紀錄表中的位置；若曾拜訪過，代表此狀態已確定無解，直接回傳 `false`，否則標記為已拜訪。
接著判斷兩字串是否都已處理完畢；若是，只有差值為零時才算成功匹配。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  const key = index1 * rowWidth + index2 * differenceWidth + difference + offset;
  if (visited[key] === 1) {
    return false;
  }
  visited[key] = 1;

  if (index1 === length1 && index2 === length2) {
    return difference === 0;
  }

  // ...
};
```

### Step 6：當 `s1` 落後或持平時，展開 `s1` 的數字

若 `difference <= 0` 且 `s1` 目前位於數字，就逐位延伸連續數字，嘗試所有可能的拆分長度（例如 `"12"` 可取 1 或 12）。
每一種拆分都將數值加進差值後遞迴搜尋；只要任一種成功即回傳 `true`，全部失敗則回傳 `false`。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  // Step 5：狀態去重與終止判定

  // s1 落後（或持平）：展開 s1 的數字
  if (difference <= 0 && index1 < length1 && codes1[index1] < 97) {
    let value = 0;
    let cursor = index1;
    while (cursor < length1 && codes1[cursor] < 97) {
      value = value * 10 + codes1[cursor] - 48;
      cursor++;
      if (search(cursor, index2, difference + value)) {
        return true;
      }
    }
    return false;
  }

  // ...
};
```

### Step 7：當 `s2` 落後或持平時，展開 `s2` 的數字

與前一步對稱：若 `difference >= 0` 且 `s2` 目前位於數字，就嘗試所有可能的拆分長度，並將數值從差值中扣除後遞迴搜尋。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  // Step 5：狀態去重與終止判定

  // Step 6：s1 落後時展開其數字

  // s2 落後（或持平）：展開 s2 的數字
  if (difference >= 0 && index2 < length2 && codes2[index2] < 97) {
    let value = 0;
    let cursor = index2;
    while (cursor < length2 && codes2[cursor] < 97) {
      value = value * 10 + codes2[cursor] - 48;
      cursor++;
      if (search(index1, cursor, difference - value)) {
        return true;
      }
    }
    return false;
  }

  // ...
};
```

### Step 8：差值為零時，嚴格比對兩側字母

走到這裡時，兩側都位於字母，或其中一側已經耗盡。若差值為零，代表兩側進度一致，必須兩側都還有字母且字母相同，才能同時前進一格；否則此路徑失敗。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  // Step 5：狀態去重與終止判定

  // Step 6：s1 落後時展開其數字

  // Step 7：s2 落後時展開其數字

  // 兩側皆位於字母（或其中一側已耗盡）
  if (difference === 0) {
    if (index1 < length1 && index2 < length2 && codes1[index1] === codes2[index2]) {
      return search(index1 + 1, index2 + 1, 0);
    }
    return false;
  }

  // ...
};
```

### Step 9：`s1` 落後時，以其字母填補 `s2` 的萬用長度

若差值為負，代表 `s2` 還有尚未被抵銷的萬用長度。此時 `s1` 的字母可填入其中一格，使 `s1` 前進一格、差值加一；
若 `s1` 已耗盡則無法填補，回傳 `false`。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  // Step 5：狀態去重與終止判定

  // Step 6：s1 落後時展開其數字

  // Step 7：s2 落後時展開其數字

  // Step 8：差值為零時比對字母

  // s1 落後：其字母填補 s2 待抵銷萬用長度中的一格
  if (difference < 0) {
    if (index1 < length1) {
      return search(index1 + 1, index2, difference + 1);
    }
    return false;
  }

  // ...
};
```

### Step 10：`s2` 落後時，以其字母填補 `s1` 的萬用長度

剩下的情況是差值為正，代表 `s1` 還有尚未被抵銷的萬用長度。
此時由 `s2` 的字母填入一格，使 `s2` 前進一格、差值減一；
若 `s2` 已耗盡則回傳 `false`。

```typescript
/**
 * 在（s1 位置、s2 位置、待抵銷長度差）上進行深度優先搜尋。
 * @param index1 目前在 s1 的位置
 * @param index2 目前在 s2 的位置
 * @param difference s1 已消耗的萬用長度減去 s2 已消耗的萬用長度
 * @returns 若剩餘的後綴可以匹配則回傳 true
 */
const search = (index1: number, index2: number, difference: number): boolean => {
  // Step 5：狀態去重與終止判定

  // Step 6：s1 落後時展開其數字

  // Step 7：s2 落後時展開其數字

  // Step 8：差值為零時比對字母

  // Step 9：s1 落後時以字母填補 s2 的萬用長度

  // s2 落後：其字母填補 s1 待抵銷萬用長度中的一格
  if (index2 < length2) {
    return search(index1, index2 + 1, difference - 1);
  }
  return false;
};
```

### Step 11：從初始狀態啟動搜尋並回傳結果

從兩字串的起點、差值為零的狀態開始搜尋，其結果就是最終答案。

```typescript
return search(0, 0, 0);
```

## 時間複雜度

- 預處理需掃描兩字串各一次，為 $O(n + m)$。
- 狀態由 `s1` 位置、`s2` 位置與差值組成，共 $O(n \cdot m \cdot D)$ 種，其中 $D$ 為最大連續數值（至多 999）。
- 每個狀態最多拜訪一次。由於連續數字至多 3 位，每個狀態的轉移數為常數。
- 總時間複雜度為 $O(n \cdot m \cdot D)$。

> $O(n \cdot m \cdot D)$

## 空間複雜度

- 字元碼陣列需 $O(n + m)$。
- 拜訪紀錄表需 $O(n \cdot m \cdot D)$。
- 遞迴深度最多 $O(n + m + D)$。
- 總空間複雜度為 $O(n \cdot m \cdot D)$。

> $O(n \cdot m \cdot D)$
