# 3530. Maximum Profit from Valid Topological Order in DAG

You are given a Directed Acyclic Graph (DAG) with `n` nodes labeled from `0` to `n - 1`, represented by a 2D array `edges`, 
where `edges[i] = [u_i, v_i]` indicates a directed edge from node `u_i` to `v_i`. 
Each node has an associated score given in an array score, where `score[i]` represents the score of node `i`.

You must process the nodes in a valid topological order. 
Each node is assigned a 1-based position in the processing order.

The profit is calculated by summing up the product of each node's score and its position in the ordering.

Return the maximum possible profit achievable with an optimal topological order.

A topological order of a DAG is a linear ordering of its nodes such that for every directed edge `u → v`, 
node `u` comes before `v` in the ordering.

**Constraints:**

- `1 <= n == score.length <= 22`
- `1 <= score[i] <= 10^5`
- `0 <= edges.length <= n * (n - 1) / 2`
- `edges[i] == [u_i, v_i]` denotes a directed edge from `u_i` to `v_i`.
- `0 <= u_i, v_i < n`
- `u_i != v_i`
- The input graph is guaranteed to be a DAG.
- There are no duplicate edges.

## 基礎思路

本題要在一張有向無環圖上，找出一組合法的拓撲順序，使「每個節點分數 × 其在順序中的位置」總和最大。
節點數最多只有 22 個，但合法拓撲順序的數量可能是階乘級別，無法逐一枚舉。

在思考解法時，可掌握以下核心觀察：

- **收益只取決於「已放置的節點集合」與「下一個放誰」**：
  下一個節點的位置，等於目前已放置的節點數加一。已放置集合內部的排列方式，不會影響之後的收益。因此可用「已放置的節點集合」作為狀態。

- **節點數極小，適合位元遮罩表示集合**：
  `n ≤ 22` 時，全部子集合約四百萬個。可用整數位元表示集合，並以位元運算快速判斷包含關係。

- **合法狀態必須滿足前置封閉性**：
  一個節點能被放入，前提是它的所有前置節點都已放置。只要逐步從合法狀態擴展，到達的狀態自然都是合法的；無法抵達的狀態可直接略過。

- **子集合必在超集合之前被處理**：
  加入一個節點後，遮罩數值必定變大。因此依遮罩數值遞增處理，即可保證轉移順序正確。

依據以上特性，可以採用以下策略：

- **預先以位元遮罩記錄每個節點的前置節點集合**，讓合法性檢查成為一次位元比對。
- **以狀態壓縮動態規劃，記錄每個已放置集合可得的最大收益**，並標記無法抵達的狀態以利剪枝。
- **對每個可抵達的狀態，計算下一個位置，再嘗試放入每個前置條件已滿足的未放置節點**，更新對應新狀態的最大收益。
- **最終答案即為「全部節點皆已放置」狀態的最大收益**。

此策略把階乘級的排列枚舉，壓縮為子集合數量乘以節點數的狀態轉移，能在限制內高效求解。

## 解題步驟

### Step 1：計算代表全部節點的完整遮罩

先建立所有節點皆已放置時對應的位元遮罩，作為狀態空間的上界與最終答案的索引。

```typescript
const fullMask = (1 << n) - 1;
```

### Step 2：建立每個節點的前置節點遮罩

走訪每條邊，將起點以位元形式記錄到終點的前置遮罩中。之後判斷某節點能否放置時，只需一次位元比對。

```typescript
// 每個節點之前必須先放置的節點位元遮罩
const prerequisiteMask = new Int32Array(n);
for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex++) {
  const edge = edges[edgeIndex];
  prerequisiteMask[edge[1]] |= 1 << edge[0];
}
```

### Step 3：初始化節點分數與狀態收益表

將分數轉為型別化陣列以加速存取，並建立大小為全部子集合數的收益表。

最大收益在 32 位元整數範圍內，因此可安全使用 `Int32Array`。以 `-1` 標記尚未抵達的狀態，空集合的收益則為 0。

```typescript
const nodeScore = Int32Array.from(score);

// 最大收益至多為 1e5 * (1 + ... + 22) = 2.53e7，因此 Int32 足夠安全；-1 表示無法抵達的狀態
const bestProfit = new Int32Array(fullMask + 1).fill(-1);
bestProfit[0] = 0;
```

### Step 4：依遮罩遞增順序處理狀態，並略過無法抵達者

依遮罩數值由小到大處理每個狀態，確保轉移前所有子集合都已處理完畢。

若目前狀態的收益仍為 `-1`，代表它違反前置封閉性、無法抵達，可直接略過。在稠密的 DAG 中，這能剪除大量狀態。

```typescript
for (let mask = 0; mask < fullMask; mask++) {
  const currentProfit = bestProfit[mask];

  // 略過未滿足前置封閉性的遮罩（在稠密 DAG 中可大量剪枝）
  if (currentProfit < 0) {
    continue;
  }

  // ...
}
```

### Step 5：計算已放置的節點數與下一個位置

以無分支的位元計數技巧，求出遮罩中為 1 的位元數，即已放置的節點數。下一個放入的節點位置為此數加一。

```typescript
for (let mask = 0; mask < fullMask; mask++) {
  // Step 4：讀取目前收益並略過無法抵達的狀態

  // 以無分支的 popcount 計算已放置的節點數
  let placedCount = mask - ((mask >>> 1) & 0x55555555);
  placedCount = (placedCount & 0x33333333) + ((placedCount >>> 2) & 0x33333333);
  placedCount = Math.imul((placedCount + (placedCount >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
  const position = placedCount + 1;

  // ...
}
```

### Step 6：逐一擷取尚未放置的節點

先求出尚未放置的節點集合，再反覆擷取其最低位元，並從集合中移除。

接著以前導零計數換算出該位元對應的節點編號，並取得其前置遮罩。這樣只會迭代真正尚未放置的節點。

```typescript
for (let mask = 0; mask < fullMask; mask++) {
  // Step 4：讀取目前收益並略過無法抵達的狀態

  // Step 5：計算已放置節點數與下一個位置

  // 透過擷取最低位元，僅迭代尚未放置的節點
  let remaining = fullMask & ~mask;
  while (remaining !== 0) {
    const lowestBit = remaining & -remaining;
    remaining ^= lowestBit;
    const node = 31 - Math.clz32(lowestBit);
    const required = prerequisiteMask[node];

    // ...
  }
}
```

### Step 7：前置條件滿足時嘗試轉移並更新最大收益

若該節點的所有前置節點都已包含在目前遮罩中，即可放到下一個位置。

將其加入遮罩形成新狀態，並計算「目前收益 + 節點分數 × 位置」作為候選值。若候選值優於新狀態既有的收益，便更新之。

```typescript
for (let mask = 0; mask < fullMask; mask++) {
  // Step 4：讀取目前收益並略過無法抵達的狀態

  // Step 5：計算已放置節點數與下一個位置

  // Step 6：建立尚未放置的節點集合
  while (remaining !== 0) {
    // Step 6：擷取最低位元並取得對應節點與其前置遮罩

    // 唯有當某節點的所有前置節點皆已在遮罩中，才能將其放到下一個位置
    if ((required & mask) === required) {
      const nextMask = mask | lowestBit;
      const candidate = currentProfit + nodeScore[node] * position;
      if (candidate > bestProfit[nextMask]) {
        bestProfit[nextMask] = candidate;
      }
    }
  }
}
```

### Step 8：回傳全部節點皆已放置時的最大收益

所有狀態處理完畢後，完整遮罩對應的收益即為最佳拓撲順序可得的最大收益。

```typescript
return bestProfit[fullMask];
```

## 時間複雜度

- 建立前置遮罩需走訪每條邊一次，為 $O(m)$，其中 $m$ 為邊數；
- 狀態共有 $2^n$ 個，每個狀態的位元計數為常數時間；
- 每個狀態最多嘗試 $n$ 個未放置節點，每次檢查與更新皆為常數時間；
- 總時間複雜度為 $O(2^n \cdot n + m)$。

> $O(2^n \cdot n + m)$

## 空間複雜度

- 狀態收益表大小為 $2^n$；
- 前置遮罩與節點分數陣列皆為 $O(n)$；
- 總空間複雜度為 $O(2^n)$。

> $O(2^n)$
