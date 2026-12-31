# 1791. Find Center of Star Graph

There is an undirected star graph consisting of `n` nodes labeled from `1` to `n`. 
A star graph is a graph where there is one center node and exactly `n - 1` edges 
that connect the center node with every other node.

You are given a 2D integer array `edges` where each `edges[i] = [u_i, v_i]` indicates 
that there is an edge between the nodes `u_i` and `v_i`. 
Return the center of the given star graph.

**Constraints:**

- `3 <= n <= 10^5`
- `edges.length == n - 1`
- `edges[i].length == 2`
- `1 <= u_i, v_i <= n`
- `u_i != v_i`
- The given `edges` represent a valid star graph.

## 基礎思路

本題給定一張合法的星狀圖，要求找出其中心節點。
星狀圖的結構非常特殊：中心節點與其餘每一個節點都恰有一條邊相連，而非中心節點彼此之間沒有任何邊。

在思考解法時，可掌握以下核心觀察：

- **中心節點出現在每一條邊上**：
  每條邊的兩個端點中，必定有一個是中心節點，因此中心節點是所有邊唯一的共同端點。

- **非中心節點只出現在一條邊上**：
  每個非中心節點的度數皆為 1，不可能同時出現在兩條不同的邊中。

- **兩條邊即足以確定中心**：
  任取兩條相異的邊，它們唯一的共同端點必定就是中心節點，無須檢視其餘的邊。

- **題目保證輸入合法**：
  不需處理非星狀圖的例外情況，可直接依結構性質推論答案。

依據以上特性，可以採用以下策略：

- **只取前兩條邊進行比對**。
- **檢查第一條邊的其中一個端點是否出現在第二條邊中**，若是則它就是中心。
- **若否，則第一條邊的另一個端點必為中心**，可直接回傳。

此策略只需常數次比對即可得出答案，與圖的規模無關。

## 解題步驟

### Step 1：取出前兩條邊並選定候選節點

由於中心節點是所有邊唯一的共同端點，只需取前兩條邊即可判斷。先以第一條邊的第一個端點作為候選節點。

```typescript
// 中心節點是每條邊唯一的共同節點，因此只需前兩條邊即可判斷
const firstEdge = edges[0];
const secondEdge = edges[1];
const candidate = firstEdge[0];
```

### Step 2：檢查候選節點是否出現在第二條邊中

若候選節點等於第二條邊的任一端點，代表它同時出現在兩條邊上，即為中心節點，可直接回傳。

```typescript
// 若第 0 條邊的第一個端點出現在第 1 條邊中，則它即為中心
if (candidate === secondEdge[0] || candidate === secondEdge[1]) {
  return candidate;
}
```

### Step 3：否則回傳第一條邊的另一個端點

若候選節點不在第二條邊中，它就只是一般節點；由於第一條邊必含中心節點，另一個端點必定就是中心。

```typescript
// 否則第 0 條邊的另一個端點必為中心
return firstEdge[1];
```

## 時間複雜度

- 僅存取前兩條邊並進行固定次數的比較；
- 不隨節點數或邊數增加而改變。
- 總時間複雜度為 $O(1)$。

> $O(1)$

## 空間複雜度

- 僅使用固定數量的區域變數；
- 無任何額外陣列或動態空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
