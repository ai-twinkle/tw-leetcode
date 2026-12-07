# 2086. Minimum Number of Food Buckets to Feed the Hamsters

You are given a 0-indexed string `hamsters` where `hamsters[i]` is either:

- `'H'` indicating that there is a hamster at index `i`, or
- `'.'` indicating that index `i` is empty.

You will add some number of food buckets at the empty indices in order to feed the hamsters. 
A hamster can be fed if there is at least one food bucket to its left or to its right. 
More formally, a hamster at index `i` can be fed if you place a food bucket at index `i - 1` and/or at index `i + 1`.

Return the minimum number of food buckets you should place at empty indices to feed all the hamsters or `-1` 
if it is impossible to feed all of them.

**Constraints:**

- `1 <= hamsters.length <= 10^5`
- `hamsters[i]` is either `'H'` or `'.'`.

## 基礎思路

本題要求在空位上放置最少數量的食物桶，使每一隻倉鼠的左側或右側至少有一個桶；若存在無法被餵食的倉鼠，則回傳 `-1`。
由於字串長度可達 $10^5$，必須以線性時間完成判斷與計數。

在思考解法時，可掌握以下核心觀察：

- **每隻倉鼠只依賴左右兩個相鄰位置**：
  能否被餵食只取決於其左右鄰格是否為空位，因此若兩側皆非空位，必定無解，可立即判定失敗。

- **右側的桶具有「共享」價值**：
  放在倉鼠右側的桶，同時也位於下一個可能的倉鼠（再往右兩格）左側，能一次餵食兩隻倉鼠；而左側的桶只能服務已經走過的位置，對後續沒有幫助。

- **由左至右掃描時，左側的狀態已確定**：
  掃描到某隻倉鼠時，若它已被前方放置的桶餵食，就應被跳過；尚未被餵食者才需決定新桶的位置。

依據以上特性，可以採用以下策略：

- **由左至右逐一掃描，遇到空位直接略過**。
- **遇到尚未被餵食的倉鼠時，優先將桶放在右側**，並一併跳過該桶可能同時餵食的下一隻倉鼠。
- **右側無法放置時，退而求其次放在左側**。
- **左右皆無空位時，立即判定無解**。

此貪婪策略在每個決策點都選擇對後續最有利的位置，可保證所用桶數最少，且只需一次線性掃描。

## 解題步驟

### Step 1：預先定義字元代碼常數

將倉鼠與空位的字元代碼定義為常數，後續可直接以整數比較字元，避免反覆建立字串。

```typescript
const HAMSTER_CODE = 72;  // 'H'
const EMPTY_CODE = 46;    // '.'
```

### Step 2：初始化長度、桶數與掃描索引

取得字串長度，並準備記錄已放置桶數的計數器，以及由左至右掃描的索引。

```typescript
const length = hamsters.length;
let bucketCount = 0;
let index = 0;
```

### Step 3：逐格掃描並略過非倉鼠的位置

透過 `while` 迴圈由左至右掃描。若目前位置不是倉鼠，就不需要任何處理，直接前進到下一格。

```typescript
while (index < length) {
  if (hamsters.charCodeAt(index) !== HAMSTER_CODE) {
    index++;
    continue;
  }

  // ...
}
```

### Step 4：優先在右側放置食物桶

若倉鼠右側存在且為空位，就將桶放在右側。這個桶也可能同時餵食位於 `index + 2` 的倉鼠，因此直接跳過三格：倉鼠本身、桶所在的格子，以及可能已被一併餵食的下一隻倉鼠。

```typescript
while (index < length) {
  // Step 3：略過非倉鼠的位置

  // 優先選擇右側格子：它也能同時餵食位於 index + 2 的倉鼠
  if (index + 1 < length && hamsters.charCodeAt(index + 1) === EMPTY_CODE) {
    bucketCount++;
    // 跳過桶所在的格子以及它可能同時餵食的倉鼠
    index += 3;
    continue;
  }

  // ...
}
```

### Step 5：右側不可用時改放左側

若右側是另一隻倉鼠或已超出邊界，則檢查左側是否為空位；若可行，就在左側放桶並前進一格。

```typescript
while (index < length) {
  // Step 3：略過非倉鼠的位置

  // Step 4：優先在右側放置食物桶

  // 當右側格子被阻擋或超出範圍時，退而使用左側格子
  if (index > 0 && hamsters.charCodeAt(index - 1) === EMPTY_CODE) {
    bucketCount++;
    index++;
    continue;
  }

  // ...
}
```

### Step 6：左右皆無空位時判定無解

若倉鼠的左右兩側都不是空位，這隻倉鼠永遠無法被餵食，直接回傳 `-1`。

```typescript
while (index < length) {
  // Step 3：略過非倉鼠的位置

  // Step 4：優先在右側放置食物桶

  // Step 5：右側不可用時改放左側

  // 兩側皆無空的鄰格，因此這隻倉鼠永遠無法被餵食
  return -1;
}
```

### Step 7：回傳所需的最少桶數

掃描完成且沒有出現無解情況時，`bucketCount` 即為餵食所有倉鼠所需的最少桶數。

```typescript
return bucketCount;
```

## 時間複雜度

- 每一格最多被掃描一次，且索引只會向右移動；
- 每次判斷與更新皆為常數時間。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 僅使用固定數量的變數與常數；
- 無任何額外陣列或動態配置空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
