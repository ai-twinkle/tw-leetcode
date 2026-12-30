# 2053. Kth Distinct String in an Array

A distinct string is a string that is present only once in an array.

Given an array of strings `arr`, and an integer `k`, return the $k^{th}$ distinct string present in `arr`. 
If there are fewer than `k` distinct strings, return an empty string `""`.

Note that the strings are considered in the order in which they appear in the array.

**Constraints:**

- `1 <= k <= arr.length <= 1000`
- `1 <= arr[i].length <= 5`
- `arr[i]` consists of lowercase English letters.

## 基礎思路

本題要求依照字串在陣列中出現的順序，找出第 `k` 個「只出現一次」的字串；若此類字串不足 `k` 個，則回傳空字串。

在思考解法時，可掌握以下核心觀察：

- **判斷「是否唯一」需要全域資訊**：
  某字串是否只出現一次，必須掃描完整個陣列才能確定，因此無法在單次走訪中邊讀邊決定答案。

- **答案順序取決於原始位置**：
  題目要求依出現順序計數，故在得知所有字串的出現次數後，仍需依原順序再走訪一次，逐一判斷並計數。

- **字串極短且字元集固定**：
  每個字串長度至多為 5，且僅由小寫英文字母組成，因此可將每個字串無碰撞地編碼為一個唯一整數，以整數比較取代字串比較。

- **固定大小的開放定址雜湊表效率極高**：
  若表格容量至少為輸入量的兩倍，負載率便能維持在一半以下，探測鏈保持很短，查找與插入的期望成本皆為常數。

依據以上特性，可以採用以下策略：

- **第一輪：將每個字串編碼為整數鍵，插入雜湊表並累計出現次數**，同時記住每個位置的字串對應到哪個槽位。
- **第二輪：依原始順序走訪，只計算出現次數恰為一的字串**，計數到第 `k` 個時立即回傳。
- **若走訪結束仍不足 `k` 個，回傳空字串**。

此策略只需兩次線性掃描，即可正確找出所求字串。

## 解題步驟

### Step 1：計算雜湊表容量與相關位元參數

取得輸入長度後，找出不小於輸入長度兩倍的最小 2 的冪次作為表格容量。這樣可以讓負載率維持在一半以下。
同時計算取模用的遮罩，以及費波那契雜湊所需的位移量。

```typescript
const length = arr.length;

// 雜湊表大小取為不小於輸入長度兩倍的 2 的冪次，使探測鏈保持簡短
let bits = 4;
while ((1 << bits) < (length << 1)) {
  bits++;
}
const capacity = 1 << bits;
const mask = capacity - 1;
const shift = 32 - bits;
```

### Step 2：配置雜湊表與位置對應陣列

建立三個型別化陣列：

- 存放編碼後鍵值的陣列，以 0 代表空槽；
- 記錄各鍵出現次數的陣列；
- 記錄每個位置的字串所屬槽位的陣列，供第二輪快速查詢。

```typescript
// 編碼後的鍵（0 代表空槽）、每個鍵的出現次數，以及每個字串所在的槽位
const tableKeys = new Int32Array(capacity);
const tableCounts = new Uint16Array(capacity);
const slotOfIndex = new Uint16Array(length);
```

### Step 3：逐一取得字串並編碼為唯一整數鍵

走訪每個字串，將字母映射為 1 到 26，並以 27 進位累積成整數。
由於沒有任何字母對應到 0，不同字串必定得到不同且非零的鍵。最大值為 $27^5 - 1$，可安全存入 32 位元整數。

```typescript
for (let index = 0; index < length; index++) {
  const word = arr[index];
  const wordLength = word.length;

  // 以 27 進位編碼並將字母映射至 1..26，可得唯一且非零的鍵（最大為 27^5 - 1）
  let code = 0;
  for (let position = 0; position < wordLength; position++) {
    code = code * 27 + (word.charCodeAt(position) - 96);
  }

  // ...
}
```

### Step 4：以費波那契雜湊定位槽位並線性探測

先將鍵值乘上黃金比例常數，再取高位元，得到初始槽位。接著以線性探測向後尋找：

- 遇到相同鍵，代表該字串已存在，停止探測；
- 遇到空槽，就寫入新鍵後停止；
- 否則前進到下一個槽位，並以遮罩實現環狀回繞。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：取得字串並進行 27 進位編碼

  // 使用費波那契雜湊，接著以線性探測直到找到該鍵或空槽
  let slot = Math.imul(code, 0x9E3779B1) >>> shift;
  while (true) {
    const storedKey = tableKeys[slot];
    if (storedKey === code) {
      break;
    }
    if (storedKey === 0) {
      tableKeys[slot] = code;
      break;
    }
    slot = (slot + 1) & mask;
  }

  // ...
}
```

### Step 5：累計出現次數並記錄字串所屬槽位

找到槽位後，將該鍵的出現次數加一，並記下目前位置的字串對應的槽位。第二輪因此無須重新編碼與探測。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：取得字串並進行 27 進位編碼

  // Step 4：以費波那契雜湊定位並線性探測

  tableCounts[slot]++;
  slotOfIndex[index] = slot;
}
```

### Step 6：依原始順序找出第 k 個唯一字串

以剩餘計數器從 `k` 開始倒數，依原始順序走訪。只有對應槽位的出現次數恰為一時才遞減計數；計數歸零時，當前字串即為答案。

```typescript
// 依原始順序走訪字串，只計算僅出現一次者
let remaining = k;
for (let index = 0; index < length; index++) {
  if (tableCounts[slotOfIndex[index]] === 1) {
    remaining--;
    if (remaining === 0) {
      return arr[index];
    }
  }
}
```

### Step 7：唯一字串不足 k 個時回傳空字串

若走訪結束仍未湊滿 `k` 個唯一字串，依題意回傳空字串。

```typescript
return "";
```

## 時間複雜度

- 計算表格容量的迴圈最多執行 $O(\log n)$ 次；
- 第一輪中，每個字串的編碼成本與其長度成正比，而長度至多為 5，視為常數；
- 表格負載率不超過一半，線性探測的期望成本為常數；
- 第二輪依序走訪一次，為 $O(n)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 雜湊表的鍵陣列與次數陣列容量為不超過 $4n$ 的 2 的冪次，為 $O(n)$；
- 位置對應槽位的陣列長度為 $n$；
- 總空間複雜度為 $O(n)$。

> $O(n)$
