# 2097. Valid Arrangement of Pairs

You are given a 0-indexed 2D integer array `pairs` where `pairs[i] = [start_i, end_i]`. 
An arrangement of pairs is valid if for every index `i` where `1 <= i < pairs.length`, 
we have `end_i-1 == start_i`.

Return any valid arrangement of `pairs`.

Note: The inputs will be generated such that there exists a valid arrangement of `pairs`.

**Constraints:**

- `1 <= pairs.length <= 10^5`
- `pairs[i].length == 2`
- `0 <= start_i, end_i <= 10^9`
- `start_i != end_i`
- No two pairs are exactly the same.
- There exists a valid arrangement of `pairs`.

## 基礎思路

本題要求將所有數對重新排列，使得每一個數對的終點恰好等於下一個數對的起點，且題目保證必定存在合法排列。
若將每個數值視為圖上的節點、每個數對視為一條有向邊，問題便轉化為：**在有向圖中找出一條恰好經過每條邊一次的路徑**，也就是歐拉路徑。

在思考解法時，可掌握以下核心觀察：

- **數對即有向邊，排列即走訪順序**：
  合法排列要求相鄰數對首尾相接，等價於沿著有向邊連續行走，且每條邊恰好使用一次。

- **歐拉路徑的起點由出入度決定**：
  在有向圖中，若存在出度比入度多一的節點，路徑必須從該節點出發；若所有節點出入度皆相等，則圖中存在歐拉迴路，可從任意有邊的節點出發。

- **數值範圍極大但節點數有限**：
  數值可達 `10^9`，無法直接作為索引；但節點數最多為邊數的兩倍，因此可將數值壓縮為連續編號，便於使用緊湊的陣列儲存。

- **遞迴走訪在大量邊時有堆疊溢位風險**：
  邊數可達 `10^5`，遞迴深度可能過深，因此需以顯式堆疊模擬走訪過程。

依據以上特性，可以採用以下策略：

- **將數值壓縮為連續節點編號，並在同一次掃描中統計每個節點的出入度**。
- **依出入度差找出歐拉路徑的起點**，若不存在則從任意邊的起點出發。
- **以壓縮稀疏列（CSR）格式建立鄰接表**，讓每個節點的出邊連續存放，並配合游標記錄下一條未使用的邊。
- **使用迭代版 Hierholzer 演算法**：沿未使用的邊不斷前進；當某節點的出邊用盡時回退，並將進入該節點的邊由後往前寫入結果，最終即得正確順序的歐拉路徑。

此策略能在線性時間內完成排列，且完全避免遞迴帶來的深度問題。

## 解題步驟

### Step 1：初始化邊數、節點上限與各項計數結構

先取得邊數，並以邊數的兩倍作為節點數上限；接著準備數值到節點編號的對照表、每條邊的起訖節點編號，以及每個節點的出度與入度計數陣列。

```typescript
const edgeCount = pairs.length;
const nodeLimit = edgeCount * 2;
const idByValue = new Map<number, number>();
const startIdOfEdge = new Int32Array(edgeCount);
const endIdOfEdge = new Int32Array(edgeCount);
const outDegree = new Int32Array(nodeLimit + 1);
const inDegree = new Int32Array(nodeLimit);
let nodeCount = 0;
```

### Step 2：將每條邊的起點與終點數值壓縮為連續節點編號

逐一掃描每個數對，對其起點與終點分別查詢對照表；若該數值尚未出現過，則配發一個新的連續編號並記錄下來。

```typescript
// 在單次掃描中將數值壓縮為連續編號並統計出入度
for (let edgeIndex = 0; edgeIndex < edgeCount; edgeIndex++) {
  const pair = pairs[edgeIndex];
  let startId = idByValue.get(pair[0]);
  if (startId === undefined) {
    startId = nodeCount++;
    idByValue.set(pair[0], startId);
  }
  let endId = idByValue.get(pair[1]);
  if (endId === undefined) {
    endId = nodeCount++;
    idByValue.set(pair[1], endId);
  }

  // ...
}
```

### Step 3：記錄每條邊的起訖編號並累計出入度

取得起訖節點編號後，將其記錄於對應的邊上，並分別累加起點的出度與終點的入度。

```typescript
for (let edgeIndex = 0; edgeIndex < edgeCount; edgeIndex++) {
  // Step 2：將起點與終點數值壓縮為連續節點編號

  startIdOfEdge[edgeIndex] = startId;
  endIdOfEdge[edgeIndex] = endId;
  outDegree[startId]++;
  inDegree[endId]++;
}
```

### Step 4：依出入度差決定歐拉路徑的起點

預設以第一條邊的起點作為出發點，此時圖中存在歐拉迴路，任意有邊的節點皆可出發。若找到出度恰比入度多一的節點，則路徑必須由該節點出發。

```typescript
// 選擇出邊多一條的節點，否則選擇迴路上的任意節點
let startNode = startIdOfEdge[0];
for (let node = 0; node < nodeCount; node++) {
  if (outDegree[node] - inDegree[node] === 1) {
    startNode = node;
    break;
  }
}
```

### Step 5：以前綴和建立 CSR 鄰接表的區段偏移

利用每個節點的出度計算前綴和，使每個節點的出邊在鄰接陣列中佔據一段連續區間 `[edgeOffset[node], edgeOffset[node + 1])`。

```typescript
// 建立 CSR 鄰接表：edgeOffset[node] .. edgeOffset[node + 1]
const edgeOffset = new Int32Array(nodeCount + 1);
for (let node = 0; node < nodeCount; node++) {
  edgeOffset[node + 1] = edgeOffset[node] + outDegree[node];
}
```

### Step 6：將每條邊填入其起點所屬的區段

複製各節點的起始偏移作為寫入游標，逐一將每條邊的編號放進其起點對應區段的下一個空位。

```typescript
const cursor = edgeOffset.slice(0, nodeCount);
const adjacencyEdges = new Int32Array(edgeCount);
for (let edgeIndex = 0; edgeIndex < edgeCount; edgeIndex++) {
  adjacencyEdges[cursor[startIdOfEdge[edgeIndex]]++] = edgeIndex;
}
```

### Step 7：重設游標作為每個節點的「下一條未使用邊」指標

填寫完成後游標已移至各區段尾端，需將其重設回區段起點，之後即可用來追蹤每個節點尚未走過的出邊。

```typescript
// 重設游標，使其作為每個節點「下一條未使用邊」的指標
cursor.set(edgeOffset.subarray(0, nodeCount));
```

### Step 8：初始化走訪所需的堆疊與結果陣列

準備節點堆疊與對應的進入邊堆疊，以顯式堆疊取代遞迴。結果陣列由後往前寫入，因此寫入位置從尾端開始。將起點推入堆疊，其進入邊以 `-1` 標記為不存在。

```typescript
const nodeStack = new Int32Array(edgeCount + 1);
const edgeStack = new Int32Array(edgeCount + 1);
const result: number[][] = new Array(edgeCount);
let writeIndex = edgeCount;
let stackSize = 1;
nodeStack[0] = startNode;
edgeStack[0] = -1;
```

### Step 9：讀取堆疊頂端節點及其下一條未使用邊的位置

每一輪先查看堆疊頂端的節點，並透過游標取得該節點下一條尚未使用之出邊在鄰接陣列中的位置。

```typescript
// 迭代版 Hierholzer：當節點的出邊用盡時，以反向順序輸出邊
while (stackSize > 0) {
  const node = nodeStack[stackSize - 1];
  const position = cursor[node];

  // ...
}
```

### Step 10：若仍有未使用的出邊，沿該邊前進並推入堆疊

若游標仍位於該節點的區段內，代表還有出邊可走。此時取出該邊並將游標後移，標記為已使用；再把邊的終點與這條進入邊一同推入堆疊，繼續向前延伸路徑。

```typescript
while (stackSize > 0) {
  // Step 9：讀取頂端節點與其下一條未使用邊的位置

  if (position < edgeOffset[node + 1]) {
    const edgeIndex = adjacencyEdges[position];
    cursor[node] = position + 1;
    nodeStack[stackSize] = endIdOfEdge[edgeIndex];
    edgeStack[stackSize] = edgeIndex;
    stackSize++;
  } else {
    // ...
  }
}
```

### Step 11：出邊用盡時回退，並由後往前寫入進入該節點的邊

若該節點已無未使用的出邊，便將其自堆疊彈出。若它有對應的進入邊（非起點的 `-1`），則將該邊對應的原始數對寫入結果陣列的尾端。由於回退順序與路徑順序相反，由後往前寫入即可得到正確排列。

```typescript
while (stackSize > 0) {
  // Step 9：讀取頂端節點與其下一條未使用邊的位置

  if (position < edgeOffset[node + 1]) {
    // Step 10：沿未使用的出邊前進並推入堆疊
  } else {
    stackSize--;
    const edgeIndex = edgeStack[stackSize];
    if (edgeIndex >= 0) {
      result[--writeIndex] = pairs[edgeIndex];
    }
  }
}
```

### Step 12：回傳最終排列

所有邊皆已依歐拉路徑順序寫入結果陣列，直接回傳。

```typescript
return result;
```

## 時間複雜度

- 壓縮數值與統計出入度需掃描所有邊一次，雜湊表操作為均攤常數時間，共 $O(n)$；
- 尋找起點與建立 CSR 前綴和皆需線性掃描節點，節點數至多為 $2n$，共 $O(n)$；
- Hierholzer 走訪中，每條邊恰被推入與彈出堆疊各一次，共 $O(n)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 數值對照表、起訖編號陣列、出入度陣列與 CSR 結構皆與邊數成線性關係；
- 節點堆疊與邊堆疊的大小至多為 $n + 1$；
- 總空間複雜度為 $O(n)$。

> $O(n)$
