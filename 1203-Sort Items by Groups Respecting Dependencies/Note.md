# 1203. Sort Items by Groups Respecting Dependencies

There are `n` items each belonging to zero or one of `m` groups 
where `group[i]` is the group that the i-th item belongs to and it's equal to `-1` 
if the `i`-th item belongs to no group. 
The items and the groups are zero indexed. 
A group can have no item belonging to it.

Return a sorted list of the items such that:

- The items that belong to the same group are next to each other in the sorted list.
- There are some relations between these items where `beforeItems[i]` is a list containing all the items 
  that should come before the `i`-th item in the sorted array (to the left of the `i`-th item).

Return any solution if there is more than one solution and return an empty list if there is no solution.

**Constraints:**

- `1 <= m <= n <= 3 * 10^4`
- `group.length == beforeItems.length == n`
- `-1 <= group[i] <= m - 1`
- `0 <= beforeItems[i].length <= n - 1`
- `0 <= beforeItems[i][j] <= n - 1`
- `i != beforeItems[i][j]`
- `beforeItems[i]` does not contain duplicates elements.

## 基礎思路

本題要求將 `n` 個項目排序，使同一群組的項目在結果中彼此相鄰，同時滿足所有「某項目必須排在另一項目之前」的先後關係；若不存在合法排序，則回傳空列表。

在思考解法時，可掌握以下核心觀察：

- **先後關係本質上構成有向圖**：
  每條「必須在前」的約束都是一條有向邊，合法排序即為此圖的拓撲排序；若圖中存在環，則必定無解。

- **約束存在兩個層次**：
  同群組內的約束只影響群組內部的相對順序；跨群組的約束則決定群組之間的先後。兩個層次都必須無環，才可能存在合法排序。

- **未分組項目可視為獨立群組**：
  不屬於任何群組的項目，相當於各自成為只含一個成員的群組，如此即可統一以「群組」的概念處理所有項目。

- **全域拓撲序已隱含所有項目層級的約束**：
  若先對全部項目求出一個滿足所有約束的全域順序，再依群組順序將項目分桶，並在每個桶內保持全域順序中的相對位置，則群組內約束自然成立，跨群組約束則由群組順序保證。

依據以上特性，可以採用以下策略：

- **為未分組項目配置專屬群組**，讓所有項目都隸屬於某個群組。
- **以壓縮鄰接表同時建立項目圖與群組圖**，群組圖只收錄跨群組的邊。
- **分別對項目圖與群組圖執行拓撲排序**，任一出現環即判定無解。
- **依群組拓撲序配置每個群組的起始位置，再以穩定的計數放置方式依全域項目順序填入結果**。

此策略只需兩次拓撲排序與一次線性分桶，即可在線性時間內得到合法排序。

## 解題步驟

### Step 1：為未分組項目配置專屬群組編號

我們建立 `groupOf` 記錄每個項目所屬的群組。若項目未分組（`-1`），則從 `m` 開始依序配置新的群組編號，使每個未分組項目各自成為獨立群組；`groupCount` 最終即為群組總數。

```typescript
// 為每個未分組的項目配置專屬的群組編號
const groupOf = new Int32Array(n);
let groupCount = m;
for (let item = 0; item < n; item++) {
  const groupId = group[item];
  if (groupId === -1) {
    groupOf[item] = groupCount++;
  } else {
    groupOf[item] = groupId;
  }
}
```

### Step 2：配置計數陣列並累計各項目的入度

為了以 CSR（壓縮稀疏列）格式儲存鄰接表，需先統計每個節點的出度。這裡先配置項目與群組各自的偏移量與入度陣列，接著逐一處理每個項目的前置列表。沒有前置項目者直接略過；否則累計總邊數，並將該項目的入度設為其前置項目數。

```typescript
// 統計項目邊與跨群組邊的出度（用於 CSR 尺寸配置）
const itemOffset = new Int32Array(n + 1);
const groupOffset = new Int32Array(groupCount + 1);
const itemInDegree = new Int32Array(n);
const groupInDegree = new Int32Array(groupCount);
let totalEdges = 0;
let crossEdges = 0;
for (let item = 0; item < n; item++) {
  const predecessors = beforeItems[item];
  const length = predecessors.length;
  if (length === 0) {
    continue;
  }
  const targetGroup = groupOf[item];
  totalEdges += length;
  itemInDegree[item] = length;

  // ...
}
```

### Step 3：統計前置項目的出度與跨群組邊

針對每個前置項目 `previous`，將其出度計入 `itemOffset[previous + 1]`。若前置項目與當前項目分屬不同群組，則這是一條跨群組邊：累加來源群組的出度與目標群組的入度，並計入跨群組邊總數。

```typescript
for (let item = 0; item < n; item++) {
  // Step 2：取得前置列表並累計項目入度

  for (let index = 0; index < length; index++) {
    const previous = predecessors[index];
    itemOffset[previous + 1]++;
    const sourceGroup = groupOf[previous];
    if (sourceGroup !== targetGroup) {
      groupOffset[sourceGroup + 1]++;
      groupInDegree[targetGroup]++;
      crossEdges++;
    }
  }
}
```

### Step 4：以前綴和計算 CSR 起始偏移量

將出度計數做前綴和，使 `itemOffset[i]` 與 `groupOffset[g]` 分別成為節點 `i` 與群組 `g` 在鄰接陣列中的起始位置。

```typescript
// 以前綴和將計數轉換為 CSR 起始偏移量
for (let index = 0; index < n; index++) {
  itemOffset[index + 1] += itemOffset[index];
}
for (let index = 0; index < groupCount; index++) {
  groupOffset[index + 1] += groupOffset[index];
}
```

### Step 5：利用移動游標填入鄰接陣列

依總邊數與跨群組邊數配置鄰接陣列，並複製起始偏移量作為游標。再次走訪所有前置關係：將邊 `previous → item` 寫入項目鄰接陣列；若為跨群組邊，則同時將 `sourceGroup → targetGroup` 寫入群組鄰接陣列。每寫入一筆就推進對應游標。

```typescript
// 利用移動游標填入鄰接陣列
const itemAdjacency = new Int32Array(totalEdges);
const groupAdjacency = new Int32Array(crossEdges);
const itemCursor = itemOffset.slice(0, n);
const groupCursor = groupOffset.slice(0, groupCount);
for (let item = 0; item < n; item++) {
  const predecessors = beforeItems[item];
  const length = predecessors.length;
  const targetGroup = groupOf[item];
  for (let index = 0; index < length; index++) {
    const previous = predecessors[index];
    itemAdjacency[itemCursor[previous]++] = item;
    const sourceGroup = groupOf[previous];
    if (sourceGroup !== targetGroup) {
      groupAdjacency[groupCursor[sourceGroup]++] = targetGroup;
    }
  }
}
```

### Step 6：將入度為 0 的項目放入拓撲佇列

對全部項目執行 Kahn 演算法。以 `itemOrder` 同時作為佇列與最終的全域順序，先將所有入度為 0 的項目放入。

```typescript
// 對所有項目執行 Kahn 演算法（全域順序滿足所有約束）
const itemOrder = new Int32Array(n);
let itemTail = 0;
for (let item = 0; item < n; item++) {
  if (itemInDegree[item] === 0) {
    itemOrder[itemTail++] = item;
  }
}
```

### Step 7：逐一處理項目佇列並檢查是否有環

依序取出佇列中的項目，透過 CSR 範圍走訪其所有後繼。每遇一條邊就遞減後繼的入度，降為 0 時將其加入佇列。若最終處理的項目數不足 `n`，代表項目圖存在環，無法排序，回傳空陣列。

```typescript
for (let head = 0; head < itemTail; head++) {
  const current = itemOrder[head];
  const end = itemOffset[current + 1];
  for (let edge = itemOffset[current]; edge < end; edge++) {
    const next = itemAdjacency[edge];
    if (--itemInDegree[next] === 0) {
      itemOrder[itemTail++] = next;
    }
  }
}
if (itemTail !== n) {
  return [];
}
```

### Step 8：將入度為 0 的群組放入拓撲佇列

接著僅使用跨群組邊對群組執行 Kahn 演算法。以 `groupOrder` 作為佇列與群組順序，先放入所有入度為 0 的群組。

```typescript
// 僅使用跨群組邊對群組執行 Kahn 演算法
const groupOrder = new Int32Array(groupCount);
let groupTail = 0;
for (let groupId = 0; groupId < groupCount; groupId++) {
  if (groupInDegree[groupId] === 0) {
    groupOrder[groupTail++] = groupId;
  }
}
```

### Step 9：逐一處理群組佇列並檢查是否有環

與項目層級相同，依序取出群組並遞減其後繼群組的入度。若最終處理的群組數不足 `groupCount`，代表群組之間存在循環依賴，回傳空陣列。

```typescript
for (let head = 0; head < groupTail; head++) {
  const current = groupOrder[head];
  const end = groupOffset[current + 1];
  for (let edge = groupOffset[current]; edge < end; edge++) {
    const next = groupAdjacency[edge];
    if (--groupInDegree[next] === 0) {
      groupOrder[groupTail++] = next;
    }
  }
}
if (groupTail !== groupCount) {
  return [];
}
```

### Step 10：依群組順序計算每個群組的起始位置

先統計每個群組包含的項目數，再依群組拓撲序累加，得到每個群組在結果陣列中的起始位置。如此一來，群組在結果中的排列順序即符合跨群組約束。

```typescript
// 依群組順序計算每個群組的桶起始位置
const groupSize = new Int32Array(groupCount);
for (let item = 0; item < n; item++) {
  groupSize[groupOf[item]]++;
}
const groupStart = new Int32Array(groupCount);
let position = 0;
for (let index = 0; index < groupCount; index++) {
  const groupId = groupOrder[index];
  groupStart[groupId] = position;
  position += groupSize[groupId];
}
```

### Step 11：依全域項目順序穩定地放入各群組桶中

依 `itemOrder` 的順序走訪所有項目，將每個項目放到其所屬群組目前的寫入位置，並推進該位置。由於放置過程是穩定的，群組內項目的相對順序與全域拓撲序一致，群組內約束因此得以滿足。

```typescript
// 穩定的計數放置可保持各群組內的項目順序
const result: number[] = new Array(n);
for (let index = 0; index < n; index++) {
  const item = itemOrder[index];
  result[groupStart[groupOf[item]]++] = item;
}
```

### Step 12：回傳排序結果

所有項目皆已放到合法位置，直接回傳結果。

```typescript
return result;
```

## 時間複雜度

- 設 $e$ 為所有前置關係的總數；群組總數至多為 $m + n$，由於 $m \le n$，群組數為 $O(n)$；
- 配置群組編號、統計出度、計算前綴和與填入鄰接陣列，各需 $O(n + e)$；
- 兩次 Kahn 演算法中，每個節點與每條邊各處理一次，為 $O(n + e)$；
- 計算群組起始位置與穩定放置皆為 $O(n)$。
- 總時間複雜度為 $O(n + e)$。

> $O(n + e)$

## 空間複雜度

- 群組編號、入度、偏移量、游標、拓撲順序與群組大小等陣列皆為 $O(n)$；
- 項目鄰接陣列與群組鄰接陣列共需 $O(e)$；
- 總空間複雜度為 $O(n + e)$。

> $O(n + e)$
