# 1796. Second Largest Digit in a String

Given an alphanumeric string `s`, 
return the second largest numerical digit that appears in `s`, or `-1` if it does not exist.

An alphanumeric string is a string consisting of lowercase English letters and digits.

**Constraints:**

- `1 <= s.length <= 500`
- `s` consists of only lowercase English letters and digits.

## 基礎思路

本題要求在一個由小寫英文字母與數字組成的字串中，找出出現過的數字裡第二大的那一個；
若不存在，則回傳 `-1`。由於數字僅有 `0` 到 `9` 十種可能，且只需關心最大與次大兩個值，因此不需要額外儲存所有數字或進行排序。

在思考解法時，可掌握以下核心觀察：

- **字母與數字可藉由字元編碼區分**：
  數字字元的編碼連續且位於字母之前，將字元編碼平移後，數字會落在 `0` 到 `9`，字母則必定大於 `9`，可藉此一次判斷並取得數值。

- **只需維護兩個狀態**：
  第二大的數字僅取決於目前的最大值與次大值，每讀到一個新數字，只需判斷它是否能更新這兩個狀態即可。

- **「相異」是關鍵條件**：
  第二大必須嚴格小於最大值，因此與最大值相同的數字不能更新次大值，否則會錯把重複的最大值當成答案。

- **答案存在理論上限**：
  數字最大為 `9`，因此次大值最多只能是 `8`；一旦次大值達到 `8`，後續不可能出現更好的答案，可提早結束掃描。

依據以上特性，可以採用以下策略：

- **單次線性掃描字串**，以字元編碼過濾字母並取得數字值。
- **以最大值與次大值兩個狀態即時更新**：新數字超過最大值時，舊最大值下移為次大值；新數字嚴格介於兩者之間時，則成為新的次大值。
- **當次大值達到理論上限時提早回傳**，減少不必要的掃描。

此策略僅需一次掃描與常數空間，即可正確求得第二大的數字。

## 解題步驟

### Step 1：初始化字串長度與兩個追蹤狀態

先取得字串長度，並將最大值與次大值初始化為 `-1`，表示尚未找到任何數字；若最終次大值仍為 `-1`，即代表答案不存在。

```typescript
const length = s.length;
let largest = -1;
let secondLargest = -1;
```

### Step 2：逐字元取得數值並略過字母

透過迴圈逐一處理每個字元：
將字元編碼減去 `'0'` 的編碼 `48`，數字字元會對應到 `0` 到 `9`，字母則必定大於 `9`，因此可直接略過大於 `9` 的值。

```typescript
for (let index = 0; index < length; index++) {
  // 將 '0'..'9' 對應至 0..9；字母（'a' = 97）會對應到大於 9 的值
  const digit = s.charCodeAt(index) - 48;

  // 略過小寫字母
  if (digit > 9) {
    continue;
  }

  // ...
}
```

### Step 3：依數字大小更新最大值與次大值

取得數字後，分成三種情況處理：

- 若大於目前最大值，舊的最大值下移成為次大值，再更新最大值；
- 若嚴格介於最大值與次大值之間，則成為新的次大值；
- 其餘情況（等於最大值，或不大於次大值）不影響答案，直接進入下一輪。

```typescript
for (let index = 0; index < length; index++) {
  // Step 2：取得數值並略過字母

  if (digit > largest) {
    // 新的最大值出現，將舊的最大值推降為第二名
    secondLargest = largest;
    largest = digit;
  } else if (digit < largest && digit > secondLargest) {
    // 嚴格介於兩個追蹤值之間：成為新的第二大值
    secondLargest = digit;
  } else {
    continue;
  }

  // ...
}
```

### Step 4：次大值達到理論上限時提早回傳

由於數字最大為 `9`，次大值最多只能是 `8`；只要狀態有更新且次大值已達 `8`，就不可能再找到更大的答案，可直接回傳。

```typescript
for (let index = 0; index < length; index++) {
  // Step 2：取得數值並略過字母

  // Step 3：更新最大值與次大值

  // 8 是可能的最高答案（需要有 9 在其之上），因此停止掃描
  if (secondLargest === 8) {
    return 8;
  }
}
```

### Step 5：回傳最終的次大值

掃描結束後，次大值即為答案；若字串中不存在兩個相異的數字，次大值會維持初始的 `-1`。

```typescript
return secondLargest;
```

## 時間複雜度

- 字串中每個字元最多處理一次；
- 每次處理僅包含常數次的比較與指派操作。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 僅使用固定數量的變數追蹤最大值與次大值；
- 無任何額外陣列或動態空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
