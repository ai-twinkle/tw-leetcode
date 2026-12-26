# 3842. Toggle Light Bulbs

You are given an array bulbs of integers between `1` and `100`.

There are `100` light bulbs numbered from `1` to `100`. 
All of them are switched off initially.

For each element `bulbs[i]` in the array bulbs:

- If the `bulbs[i]^{th}` light bulb is currently off, switch it on.
- Otherwise, switch it off.

Return the list of integers denoting the light bulbs that are on in the end, 
sorted in ascending order. 
If no bulb is on, return an empty list.

**Constraints:**

- `1 <= bulbs.length <= 100`
- `1 <= bulbs[i] <= 100`

## 基礎思路

本題要求模擬 100 顆燈泡的開關切換：每次操作會反轉指定燈泡的狀態，最後依遞增順序回傳所有亮著的燈泡編號。

在思考解法時，可掌握以下核心觀察：

- **切換的本質是奇偶性**：
  一顆燈泡被切換偶數次會回到熄滅，切換奇數次則為點亮。因此每顆燈泡只需一個二元狀態，每次操作就是反轉該狀態。

- **狀態空間固定且極小**：
  燈泡只有 100 顆，可以把所有燈泡的狀態壓縮成數個固定寬度的位元字組。每顆燈泡對應一個位元，反轉狀態即為對該位元做互斥或運算。

- **位元由低到高的順序即為編號順序**：
  只要讓燈泡編號與位元位置一一對應，並由低位往高位讀取被設置的位元，輸出自然就是遞增排序，不需要額外排序。

- **只走訪被設置的位元**：
  透過「取出最低設置位元」再「清除該位元」的技巧，可以略過所有為零的位元，只處理真正亮著的燈泡。

依據以上特性，可以採用以下策略：

- **以固定數量的 32 位元字組作為位元集合**，涵蓋全部 100 顆燈泡。
- **依序對每次操作所指定的位元做互斥或反轉**，完成全部模擬。
- **由低至高掃描各字組，逐一取出最低設置位元並換算回燈泡編號**，直接得到遞增的結果。

此策略只用常數大小的空間就能完成模擬，輸出也天生有序，簡潔且高效。

## 解題步驟

### Step 1：建立位元集合並取得操作次數

使用 4 個 32 位元整數，共 128 個位元，足以涵蓋編號 1 到 100 的燈泡。同時預先取得操作陣列的長度。

```typescript
// 4 x 32 位元 = 128 位元，足以涵蓋燈泡 1..100
const bitWords = new Int32Array(4);
const length = bulbs.length;
```

### Step 2：依序反轉每次操作對應的位元

編號 `n` 的燈泡對應位元索引 `n - 1`。
以 `bitIndex >>> 5` 定位所在的字組，以 `bitIndex & 31` 定位字組內的位元位置，再用互斥或反轉該位元，完成一次開關切換。

```typescript
// 對每顆燈泡反轉其位元（燈泡 n 存放於位元索引 n - 1）
for (let index = 0; index < length; index++) {
  const bitIndex = bulbs[index] - 1;
  bitWords[bitIndex >>> 5] ^= 1 << (bitIndex & 31);
}
```

### Step 3：初始化結果陣列

準備一個陣列，收集最後仍亮著的燈泡編號。

```typescript
const result: number[] = [];
```

### Step 4：由低至高走訪各字組並計算基準編號

依序處理每個字組，取出該字組的位元內容，並計算其第 0 位元所對應的燈泡編號，作為之後換算的基準。
字組由低到高處理，可確保輸出天然遞增。

```typescript
// 由低位往高位讀取被設置的位元，因此輸出已天然排序
for (let wordIndex = 0; wordIndex < 4; wordIndex++) {
  let word = bitWords[wordIndex];
  const baseNumber = (wordIndex << 5) + 1;

  // ...
}
```

### Step 5：逐一取出最低設置位元並換算為燈泡編號

在字組仍有設置位元時持續處理，每輪分三步：

1. 以 `word & -word` 只保留最低的設置位元。
2. 用 `31 - Math.clz32(lowestBit)` 求出該位元的位置，加上基準編號後得到燈泡編號，加入結果。
3. 以互斥或清除該位元，繼續處理下一個設置位元。

```typescript
for (let wordIndex = 0; wordIndex < 4; wordIndex++) {
  // Step 4：取得字組內容與基準編號

  while (word !== 0) {
    // 只保留最低的設置位元
    const lowestBit = word & -word;

    // 將該位元轉為其位置（0..31），再換算為燈泡編號
    result.push(baseNumber + 31 - Math.clz32(lowestBit));

    // 清除該位元並繼續處理下一個
    word ^= lowestBit;
  }
}
```

### Step 6：回傳結果

所有字組處理完畢後，`result` 已依遞增順序收集了所有亮著的燈泡，直接回傳。

```typescript
return result;
```

## 時間複雜度

- 模擬階段對每次操作做一次常數時間的位元反轉，共 $O(n)$，其中 $n$ 為操作次數；
- 讀取階段只掃描固定的 4 個字組，最多處理 100 個設置位元，為 $O(1)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 位元集合固定只用 4 個 32 位元整數；
- 不計輸出結果所佔用的空間，其餘僅使用固定數量的變數；
- 總空間複雜度為 $O(1)$。

> $O(1)$
