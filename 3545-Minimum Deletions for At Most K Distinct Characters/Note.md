# 3545. Minimum Deletions for At Most K Distinct Characters

You are given a string `s` consisting of lowercase English letters, and an integer `k`.

Your task is to delete some (possibly none) of the characters in the string 
so that the number of distinct characters in the resulting string is at most `k`.

Return the minimum number of deletions required to achieve this.

**Constraints:**

- `1 <= s.length <= 16`
- `1 <= k <= 16`
- `s` consists only of lowercase English letters.

## 基礎思路

本題要求刪除字串中部分字元，使剩餘字串中相異字元的種類數不超過 `k`，並求最少需要刪除多少個字元。

在思考解法時，可掌握以下核心觀察：

- **刪除的單位實質上是「整種字母」**：
  若某個字母只刪除部分出現次數，種類數並不會減少，等於白白浪費刪除次數。因此若要減少一種字母，就必須刪除它的全部出現次數。

- **種類數若本就足夠少則無需刪除**：
  相異字元數不可能超過字串長度，因此當字串長度不超過 `k`，或相異字元數本身不超過 `k` 時，答案皆為 `0`。

- **貪婪地移除出現次數最少的字母即為最佳**：
  需要移除的字母種類數是固定的，每移除一種字母的代價等於它的出現次數，因此優先移除出現次數最少的字母，可使總刪除數最小。

- **出現次數的範圍極小，可用計數取代排序**：
  每個字母的出現次數不會超過字串長度（最多 16），因此可依出現次數分桶，再由小到大取用，不需要進行比較排序。

依據以上特性，可以採用以下策略：

- **先統計每個字母的出現次數，並統計相異字母數量**。
- **將各字母依出現次數放入對應的桶中**。
- **計算需要移除的字母種類數，並由出現次數最小的桶開始貪婪取用**，同時累加刪除數量，直到移除足夠的種類為止。

此策略只需線性統計加上極小範圍的桶掃描，即可得到最少刪除次數。

## 解題步驟

### Step 1：快速處理字串長度不超過 `k` 的情況

相異字元數不可能超過字串長度，因此若長度不超過 `k`，就已經滿足條件，可直接回傳 0。

```typescript
const length = s.length;

// 相異字元數不可能超過字串長度，因此不需要任何刪除
if (length <= k) {
  return 0;
}
```

### Step 2：統計每個字母的出現次數

使用以字元編碼為索引的型別化陣列，逐一掃描字串，累加每個字母的出現次數。

```typescript
// 以字元編碼為索引的型別化陣列統計每個字母的出現次數
const letterCount = new Uint8Array(26);
for (let index = 0; index < length; index++) {
  letterCount[s.charCodeAt(index) - 97]++;
}
```

### Step 3：依出現次數將字母分桶並統計相異字母數

由於出現次數最多為 16，可建立大小為 17 的桶陣列，將每個有出現的字母放入其出現次數對應的桶中，同時累計相異字母的數量，藉此避免排序。

```typescript
// 依出現次數將字母分桶（最大出現次數為 16），以避免排序
const frequencyBucket = new Uint8Array(17);
let distinctCount = 0;
for (let letter = 0; letter < 26; letter++) {
  const count = letterCount[letter];
  if (count !== 0) {
    frequencyBucket[count]++;
    distinctCount++;
  }
}
```

### Step 4：計算需要移除的字母種類數

需要移除的種類數等於相異字母數減去 `k`。若不需移除任何種類，則直接回傳 0。

```typescript
let lettersToRemove = distinctCount - k;
if (lettersToRemove <= 0) {
  return 0;
}
```

### Step 5：由出現次數最少的桶開始貪婪移除字母

從出現次數 1 開始往上掃描各桶，跳過空桶。
對於非空的桶，取用該桶字母數與剩餘需移除種類數兩者中的較小值，並將「取用數量 × 出現次數」累加至刪除總數，直到移除足夠的種類為止。

```typescript
// 優先移除出現次數最少的字母，可使總刪除數最小
let deletions = 0;
for (let frequency = 1; lettersToRemove > 0; frequency++) {
  const available = frequencyBucket[frequency];
  if (available === 0) {
    continue;
  }

  const taken = available < lettersToRemove ? available : lettersToRemove;
  deletions += taken * frequency;
  lettersToRemove -= taken;
}
```

### Step 6：回傳最少刪除次數

完成貪婪移除後，`deletions` 即為所求的最少刪除次數。

```typescript
return deletions;
```

## 時間複雜度

- 統計字母出現次數需掃描字串一次，為 $O(n)$；
- 分桶需掃描固定 26 個字母，為常數時間；
- 貪婪移除最多掃描到最大出現次數，不超過 $n$，為 $O(n)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 字母計數陣列大小固定為 26，出現次數桶大小固定為 17；
- 其餘僅使用固定數量的變數；
- 總空間複雜度為 $O(1)$。

> $O(1)$
