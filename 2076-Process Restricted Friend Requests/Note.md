# 2076. Process Restricted Friend Requests

You are given an integer `n` indicating the number of people in a network. 
Each person is labeled from `0` to `n - 1`.

You are also given a 0-indexed 2D integer array `restrictions`, 
where `restrictions[i] = [x_i, y_i]` means that person `x_i` and person `y_i` cannot become friends, 
either directly or indirectly through other people.

Initially, no one is friends with each other. 
You are given a list of friend `requests` as a 0-indexed 2D integer array requests, 
where `requests[j] = [u_j, v_j]` is a friend request between person `u_j` and person `v_j`.

A friend request is successful if `u_j` and `v_j` can be friends. 
Each friend request is processed in the given order (i.e., `requests[j]` occurs before `requests[j + 1]`), 
and upon a successful request, `u_j` and `v_j` become direct friends for all future friend requests.

Return a boolean array `result`, 
where each `result[j]` is `true` if the `j^{th}` friend request is successful or `false` if it is not.

Note: If `u_j` and `v_j` are already direct friends, the request is still successful.

**Constraints:**

- `2 <= n <= 1000`
- `0 <= restrictions.length <= 1000`
- `restrictions[i].length == 2`
- `0 <= x_i, y_i <= n - 1`
- `x_i != y_i`
- `1 <= requests.length <= 1000`
- `requests[j].length == 2`
- `0 <= u_j, v_j <= n - 1`
- `u_j != v_j`

## 基礎思路

本題要求依序處理一連串交友請求，並判斷每筆請求能否成功。成功的條件是：合併後，任何一組被限制的兩人都不能落在同一個朋友圈中，無論是直接還是間接成為朋友。由於朋友關係具有遞移性，問題的本質是動態維護「連通分量」，並在每次合併前檢查是否違反限制。

在思考解法時，可掌握以下核心觀察：

- **朋友圈即為連通分量**：
  間接朋友也算朋友，因此只需關心每個人目前屬於哪個群組，而不必記錄具體的朋友路徑。

- **請求只可能合併兩個群組**：
  若兩人已在同一群組，請求必定成功，群組結構也不會改變；否則請求成立的唯一後果，就是將兩人所屬的兩個群組合而為一。

- **限制只會在跨群組合併時被破壞**：
  一組限制被違反，當且僅當其兩端分別位於即將合併的兩個群組中。因此每次合併前，只需檢查所有限制的兩端是否恰好橫跨這兩個群組。

- **頻繁查詢所屬群組的成本需壓低**：
  每筆請求都要對所有限制查詢群組歸屬，查詢次數遠多於合併次數。因此適合讓每個人直接記錄自己所屬群組的代表，使查詢為常數時間，再把成本轉移到合併時的重新標記。

- **依大小合併可控制重新標記的總成本**：
  每次只重新標記較小群組的成員，則每個人被重新標記時，所在群組大小至少翻倍，因此每人最多被重新標記對數次。

依據以上特性，可以採用以下策略：

- **以「直接記錄代表」的方式維護群組歸屬**，讓每次查詢都是常數時間。
- **以環狀鏈結串列串起每個群組的所有成員**，合併時可走訪較小群組並重新標記，再以常數時間把兩個串列接成一個。
- **每筆請求先判斷是否已同群組，再逐一檢查限制是否橫跨兩群組**，通過檢查才依大小進行合併。

此策略讓查詢成本降為常數，合併成本得以攤還，可在題目規模內高效處理所有請求。

## 解題步驟

### Step 1：取得限制與請求的數量

先記錄限制條件與交友請求的總數，供後續建立陣列與迴圈使用。

```typescript
const restrictionCount = restrictions.length;
const requestCount = requests.length;
```

### Step 2：將限制條件攤平為兩個型別化陣列

將每組限制的兩端分別存入兩個 `Int32Array`。之後每筆請求都要反覆掃描所有限制，連續的記憶體配置能讓讀取更快，也更容易留在快取中。

```typescript
// 將限制條件攤平為型別化陣列，讀取更快且能保持在快取中
const restrictedFirst = new Int32Array(restrictionCount);
const restrictedSecond = new Int32Array(restrictionCount);
for (let index = 0; index < restrictionCount; index++) {
  const pair = restrictions[index];
  restrictedFirst[index] = pair[0];
  restrictedSecond[index] = pair[1];
}
```

### Step 3：初始化群組結構

建立三個陣列：

- `rootOf`：每個人目前所屬群組的根。
- `nextMember`：把同群組成員串成環狀鏈結串列。
- `componentSize`：每個群組的大小。

初始時每個人各自成為一個群組，根是自己，串列只含自己，大小為 1。

```typescript
// rootOf[i] 永遠是當前確切的根，因此查詢為 O(1)，無需 find()
const rootOf = new Int32Array(n);
// nextMember 將每個連通分量中的所有成員串成環狀鏈結串列
const nextMember = new Int32Array(n);
const componentSize = new Int32Array(n);
for (let person = 0; person < n; person++) {
  rootOf[person] = person;
  nextMember[person] = person;
  componentSize[person] = 1;
}
```

### Step 4：建立結果陣列

配置與請求數量等長的布林陣列，用來記錄每筆請求是否成功。

```typescript
const result: boolean[] = new Array(requestCount);
```

### Step 5：逐筆處理請求，若兩人已在同一群組則直接成功

依序處理每筆請求，先取得兩人各自所屬群組的根。若兩個根相同，代表兩人已是朋友，請求必定成功，直接記錄後處理下一筆。

```typescript
for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
  const request = requests[requestIndex];
  let firstRoot = rootOf[request[0]];
  let secondRoot = rootOf[request[1]];

  // 已在同一群組，請求必定成功
  if (firstRoot === secondRoot) {
    result[requestIndex] = true;
    continue;
  }

  // ...
}
```

### Step 6：檢查合併是否會破壞任何限制

逐一檢查每組限制兩端所屬的群組。若兩端恰好分別位於即將合併的兩個群組中，合併就會讓這兩人成為朋友，請求必須拒絕。檢查結果寫入答案；若不允許，則跳過合併。

```typescript
for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
  // Step 5：取得兩人所屬群組的根，若已同群組則直接成功

  // 僅當某限制的兩端分別位於即將合併的兩個群組時，該限制才會被破壞
  let isAllowed = true;
  for (let index = 0; index < restrictionCount; index++) {
    const rootX = rootOf[restrictedFirst[index]];
    const rootY = rootOf[restrictedSecond[index]];
    if ((rootX === firstRoot && rootY === secondRoot) || (rootX === secondRoot && rootY === firstRoot)) {
      isAllowed = false;
      break;
    }
  }

  result[requestIndex] = isAllowed;
  if (!isAllowed) {
    continue;
  }

  // ...
}
```

### Step 7：依群組大小決定合併方向

為了讓重新標記的總成本最小，交換兩個根，使 `firstRoot` 總是較大的群組、`secondRoot` 總是較小的群組，之後只重新標記較小的一方。

```typescript
for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
  // Step 5：取得兩人所屬群組的根，若已同群組則直接成功

  // Step 6：檢查合併是否會破壞任何限制

  // 依大小合併，使較小的群組被重新標記（總計 O(n log n) 次重新標記）
  if (componentSize[firstRoot] < componentSize[secondRoot]) {
    const temporary = firstRoot;
    firstRoot = secondRoot;
    secondRoot = temporary;
  }

  // ...
}
```

### Step 8：重新標記較小群組的所有成員

從較小群組的根出發，沿環狀鏈結串列走訪一圈，把每位成員的根改為較大群組的根。這樣合併後的查詢仍然是常數時間。

```typescript
for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
  // Step 5：取得兩人所屬群組的根，若已同群組則直接成功

  // Step 6：檢查合併是否會破壞任何限制

  // Step 7：依群組大小決定合併方向

  // 將較小群組的每個成員重新標記為指向較大群組的根
  let member = secondRoot;
  do {
    rootOf[member] = firstRoot;
    member = nextMember[member];
  } while (member !== secondRoot);

  // ...
}
```

### Step 9：串接兩個環狀成員串列並更新群組大小

交換兩個根的 `nextMember` 指標，就能以常數時間把兩個環狀串列接成一個。最後把較小群組的大小併入較大群組。

```typescript
for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
  // Step 5：取得兩人所屬群組的根，若已同群組則直接成功

  // Step 6：檢查合併是否會破壞任何限制

  // Step 7：依群組大小決定合併方向

  // Step 8：重新標記較小群組的所有成員

  // 交換 next 指標即可將兩個環狀成員串列合併為一
  const temporaryNext = nextMember[firstRoot];
  nextMember[firstRoot] = nextMember[secondRoot];
  nextMember[secondRoot] = temporaryNext;

  componentSize[firstRoot] += componentSize[secondRoot];
}
```

### Step 10：回傳最終結果

所有請求處理完畢後，回傳記錄每筆請求是否成功的結果陣列。

```typescript
return result;
```

## 時間複雜度

- 設 $n$ 為人數，$r$ 為限制數量，$q$ 為請求數量。
- 攤平限制條件需 $O(r)$，初始化群組結構需 $O(n)$。
- 每筆請求需掃描全部限制，每次查詢為 $O(1)$，因此共 $O(q \cdot r)$。
- 依大小合併時，每人最多被重新標記 $O(\log n)$ 次，重新標記總成本為 $O(n \log n)$；串接串列與更新大小每次為 $O(1)$。
- 總時間複雜度為 $O(q \cdot r + n \log n)$。

> $O(q \cdot r + n \log n)$

## 空間複雜度

- 攤平後的限制陣列需 $O(r)$。
- 根陣列、環狀串列陣列與群組大小陣列各需 $O(n)$。
- 結果陣列需 $O(q)$。
- 總空間複雜度為 $O(n + r + q)$。

> $O(n + r + q)$
