# 1202. Smallest String With Swaps

You are given a string `s`, and an array of pairs of indices in the string `pairs` 
where `pairs[i] = [a, b]` indicates 2 indices(0-indexed) of the string.

You can swap the characters at any pair of indices in the given `pairs` any number of times.

Return the lexicographically smallest string that `s` can be changed to after using the swaps.

**Constraints:**

- `1 <= s.length <= 10^5`
- `0 <= pairs.length <= 10^5`
- `0 <= pairs[i][0], pairs[i][1] < s.length`
- `s` only contains lower case English letters.

## 基礎思路

本題要求在可依指定索引對任意次數交換字元的前提下，求出字典序最小的字串。
由於字串長度與索引對數量皆可達 $10^5$，若嘗試模擬交換過程或枚舉排列，計算量將無法承受，因此需要從交換關係的結構本身著手。

在思考解法時，可掌握以下核心觀察：

- **交換關係具有傳遞性**：
  若位置甲能與乙交換、乙能與丙交換，則透過多次交換，甲、乙、丙三者的字元可以任意重排。
  因此所有索引對會將位置劃分為若干個連通群組，群組內的字元可任意排列，群組之間則完全獨立。

- **字典序最小等價於「小字元盡量放前面」**：
  在每個群組內，將群組擁有的字元由小到大排序，再依序填入群組中由小到大的位置，即可使整體字典序最小；各群組互不干擾，可分別處理。

- **連通群組可用並查集高效維護**：
  透過合併與路徑壓縮，能在接近常數的攤還時間內處理大量索引對，快速得知每個位置所屬的群組。

- **字元種類僅 26 種**：
  群組內的字元排序不需使用一般比較排序，以計數排序即可在線性時間內完成。

- **位置分組可避免動態容器**：
  先統計每個群組的大小，再以前綴和決定各群組在一個共用陣列中的起點，並依位置遞增順序填入；如此每個群組內的位置自然保持遞增，不必再額外排序。

依據以上特性，可以採用以下策略：

- **以並查集合併所有索引對**，找出每個位置所屬的連通群組。
- **以計數與前綴和將位置按群組分桶**，同時保證每桶內的位置為遞增順序。
- **對每個群組進行計數排序**，將最小的字元依序分配給群組內最前面的位置。
- **最後一次性組出結果字串**，必要時分段處理以避免超過函數參數數量上限。

此策略能在接近線性的時間內求出字典序最小的結果，兼顧正確性與效能。

## 解題步驟

### Step 1：實作並查集的找根輔助函數

我們需要一個能快速找出節點所屬群組根節點的輔助函數。此函數在向上追溯的同時採用路徑減半，讓節點直接指向祖父節點，以壓縮後續查找的路徑長度。

```typescript
/**
 * 以路徑減半的方式找出節點的根。
 * @param parent 每個索引的父節點連結
 * @param node 欲解析的索引
 * @returns 包含該節點之連通分量的根索引
 */
function findRoot(parent: Int32Array, node: number): number {
  while (parent[node] !== node) {
    // 路徑減半：向上走時將節點指向其祖父節點
    parent[node] = parent[parent[node]];
    node = parent[node];
  }
  return node;
}
```

### Step 2：處理無法交換的邊界情況

在主函數中，先取得字串長度與索引對數量；若沒有任何索引對，或字串只有一個字元，則無法進行任何有意義的交換，原字串即為答案，可直接回傳。

```typescript
const length = s.length;
const pairCount = pairs.length;

// 無法進行任何交換，原字串即為答案
if (pairCount === 0 || length === 1) {
  return s;
}
```

### Step 3：初始化並查集結構

建立 `parent` 與 `componentSize` 兩個陣列，令每個位置初始時各自為獨立群組：父節點指向自己，群組大小為 1。

```typescript
const parent = new Int32Array(length);
const componentSize = new Int32Array(length);
for (let index = 0; index < length; index++) {
  parent[index] = index;
  componentSize[index] = 1;
}
```

### Step 4：依群組大小合併所有索引對

逐一處理每個索引對，找出兩端各自的根；若已屬同一群組則略過，否則將較小的群組掛到較大的群組底下，並累加群組大小，以維持樹的高度平衡。

```typescript
// 依連通分量大小合併每一組索引對
for (let pairIndex = 0; pairIndex < pairCount; pairIndex++) {
  const pair = pairs[pairIndex];
  let rootA = findRoot(parent, pair[0]);
  let rootB = findRoot(parent, pair[1]);
  if (rootA === rootB) {
    continue;
  }
  if (componentSize[rootA] < componentSize[rootB]) {
    const temporary = rootA;
    rootA = rootB;
    rootB = temporary;
  }
  parent[rootB] = rootA;
  componentSize[rootA] += componentSize[rootB];
}
```

### Step 5：解析每個位置的最終根並統計群組成員數

合併完成後，對每個位置重新找出最終的根並記錄於 `rootOf`，同時以 `groupEnd` 暫存每個根所屬群組的成員數量。

```typescript
// 解析每個索引的最終根，並統計每個根的成員數量
const rootOf = new Int32Array(length);
const groupEnd = new Int32Array(length);
for (let index = 0; index < length; index++) {
  const root = findRoot(parent, index);
  rootOf[index] = root;
  groupEnd[root]++;
}
```

### Step 6：以排他前綴和計算各群組的起始位置

將 `groupEnd` 中的成員數量轉換為排他前綴和，使每個根對應到該群組在成員列表中的起始位置。

```typescript
// 排他前綴和可得出每個群組在成員列表中的起始位置
let runningOffset = 0;
for (let root = 0; root < length; root++) {
  const size = groupEnd[root];
  groupEnd[root] = runningOffset;
  runningOffset += size;
}
```

### Step 7：依群組將位置分桶

依位置遞增的順序，將每個位置寫入其所屬群組的下一個空位。由於遍歷順序本身遞增，每個桶內的位置自然保持排序；寫入完成後，`groupEnd` 也恰好轉為各群組的結束位置。

```typescript
// 依群組將索引分桶；遞增的遍歷順序使每個桶內保持排序
const members = new Int32Array(length);
for (let index = 0; index < length; index++) {
  members[groupEnd[rootOf[index]]++] = index;
}
```

### Step 8：逐一走訪群組並處理空群組與單一成員群組

準備結果緩衝區與字母計數陣列，並以 `groupStart` 追蹤目前群組的起點。走訪每個根時，以 `groupEnd[root]` 作為群組終點：

- 若起點等於終點，代表該根不是任何群組的根，直接略過；
- 若群組只有一個成員，該位置無法與其他位置交換，保留原字元後推進起點。

```typescript
const result = new Uint8Array(length);
const letterCount = new Int32Array(26);
let groupStart = 0;

for (let root = 0; root < length; root++) {
  const groupStop = groupEnd[root];
  if (groupStop === groupStart) {
    continue;
  }

  // 單一成員的群組保留其原本的字元
  if (groupStop - groupStart === 1) {
    const onlyIndex = members[groupStart];
    result[onlyIndex] = s.charCodeAt(onlyIndex);
    groupStart = groupStop;
    continue;
  }

  // ...
}
```

### Step 9：對群組內字母進行計數

對多成員群組，掃描群組內所有位置的字元，以 `letterCount` 統計 26 個小寫字母各自出現的次數，作為計數排序的基礎。

```typescript
for (let root = 0; root < length; root++) {
  // Step 8：取得群組範圍並處理空群組與單一成員群組

  // 對群組內的字母進行計數排序
  for (let position = groupStart; position < groupStop; position++) {
    letterCount[s.charCodeAt(members[position]) - 97]++;
  }

  // ...
}
```

### Step 10：將字母由小到大分配給遞增的位置

從最小的字母開始，依序跳過計數為零的字母，將當前最小的可用字母填入群組中下一個位置，並遞減其計數。分配結束後所有計數恰好歸零，可直接給下一個群組重複使用；最後將起點推進至本群組終點。

```typescript
for (let root = 0; root < length; root++) {
  // Step 8：取得群組範圍並處理空群組與單一成員群組

  // Step 9：統計群組內各字母的數量

  // 依遞增順序將字母分配給遞增的索引；計數會歸零以便重複使用
  let letter = 0;
  for (let position = groupStart; position < groupStop; position++) {
    while (letterCount[letter] === 0) {
      letter++;
    }
    letterCount[letter]--;
    result[members[position]] = letter + 97;
  }

  groupStart = groupStop;
}
```

### Step 11：長度較短時直接組出輸出字串

為避免一次傳入過多參數超過上限，設定分段大小；若結果長度未超過分段大小，可直接一次轉換為字串並回傳。

```typescript
// 分段建立輸出字串，以避免超過函數參數數量上限
const chunkSize = 8192;
if (length <= chunkSize) {
  return String.fromCharCode.apply(null, result as unknown as number[]);
}
```

### Step 12：長度較長時分段組出輸出字串

若結果長度超過分段大小，則每次取出一段子陣列轉換為字串並暫存，最後合併所有片段後回傳。

```typescript
const pieces: string[] = [];
for (let start = 0; start < length; start += chunkSize) {
  pieces.push(String.fromCharCode.apply(null, result.subarray(start, start + chunkSize) as unknown as number[]));
}
return pieces.join("");
```

## 時間複雜度

- 設 $n$ 為字串長度、$p$ 為索引對數量；
- 並查集採用依大小合併與路徑減半，處理所有索引對與解析所有位置的根共需 $O((n + p) \cdot \alpha(n))$，其中 $\alpha$ 為反阿克曼函數；
- 計數、前綴和與分桶皆為線性掃描，需 $O(n)$；
- 每個多成員群組的計數排序需 $O(\text{群組大小} + 26)$，多成員群組數量不超過 $n / 2$，合計為 $O(n)$；
- 組出輸出字串需 $O(n)$。
- 總時間複雜度為 $O((n + p) \cdot \alpha(n))$。

> $O((n + p) \cdot \alpha(n))$

## 空間複雜度

- 並查集、根索引、群組邊界、成員列表與結果緩衝區皆為長度 $n$ 的陣列，需 $O(n)$；
- 字母計數陣列固定為 26 格，為 $O(1)$；
- 輸出字串的分段片段合計為 $O(n)$。
- 總空間複雜度為 $O(n)$。

> $O(n)$
