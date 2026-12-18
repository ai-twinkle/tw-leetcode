# 3500. Minimum Cost to Divide Array Into Subarrays

You are given two integer arrays, `nums` and `cost`, of the same size, and an integer `k`.

You can divide `nums` into subarrays. 
The cost of the ith subarray consisting of elements `nums[l..r]` is:

- `(nums[0] + nums[1] + ... + nums[r] + k * i) * (cost[l] + cost[l + 1] + ... + cost[r])`.

Note that `i` represents the order of the subarray: 1 for the first subarray, 2 for the second, and so on.

Return the minimum total cost possible from any valid division.

**Constraints:**

- `1 <= nums.length <= 1000`
- `cost.length == nums.length`
- `1 <= nums[i], cost[i] <= 1000`
- `1 <= k <= 1000`

## 基礎思路

本題要求將陣列切分為若干連續子陣列。
第 `i` 段子陣列的成本為「從開頭到該段結尾的數值總和加上 `k * i`」乘上「該段的成本總和」，目標是求出最小總成本。
由於長度最大可達 1000，若對每個切分點枚舉所有前一個切分點，會產生平方級的轉移，因此需要更有效率的策略。

在思考解法時，可掌握以下核心觀察：

- **段序號帶來的懲罰可轉換為與段序號無關的形式**：
  第 `i` 段的成本會被乘上 `k * i`，等價於每開啟一段新子陣列時，都要對「從該段起點到陣列結尾的全部成本」額外付出一次 `k` 倍的懲罰。
  如此一來，轉移不再需要記錄目前是第幾段。

- **前綴和能以常數時間表達區段總和**：
  數值與成本的區段總和皆可由前綴和相減取得，使每次轉移的成本計算都只需常數時間。

- **轉移式可拆解為直線求最小值**：
  展開後，轉移式中只與目前結尾有關的部分可提出成為常數，其餘部分對每個候選起點而言是一條直線：
  斜率由該起點的成本前綴決定，截距由該起點的最佳解與懲罰決定。查詢點則是目前結尾的數值前綴和。

- **斜率與查詢點皆具單調性**：
  由於所有成本皆為正，各直線的斜率嚴格遞減；由於所有數值皆為正，查詢點嚴格遞增。
  因此可用單調凸包維護下包絡線，並以只前進的指標完成查詢。

依據以上特性，可以採用以下策略：

- **先建立數值與成本的前綴和**，並將段序號懲罰轉換為與起點相關的常數項。
- **以凸包優化動態規劃**：每個狀態對應一條直線，依序加入凸包並移除被支配的直線。
- **利用查詢點的單調性，以單調前進的指標取得目前最佳直線**，使整體轉移攤還為線性時間。

此策略能將原本平方級的轉移降為線性，兼顧正確性與效能。

## 解題步驟

### Step 1：建立數值與成本的前綴和

先取得陣列長度，再建立數值與成本的前綴和陣列，之後即可以常數時間取得任意區段的總和。

```typescript
const length = nums.length;

// nums 與 cost 的前綴和（索引 i 涵蓋元素 [0, i)）。
const prefixNums = new Float64Array(length + 1);
const prefixCost = new Float64Array(length + 1);
for (let index = 0; index < length; index++) {
  prefixNums[index + 1] = prefixNums[index] + nums[index];
  prefixCost[index + 1] = prefixCost[index] + cost[index];
}
```

### Step 2：計算總成本與固定懲罰項

段序號懲罰經轉換後，會產生一個與切分方式無關的固定項 `k * totalCost`，在此預先計算。

```typescript
const totalCost = prefixCost[length];
const constantPenalty = k * totalCost;
```

### Step 3：初始化凸包並加入起始狀態的直線

每個狀態 `l` 對應一條直線，斜率為 `-prefixCost[l]`，截距為 `dp[l] - k * prefixCost[l]`。
建立儲存斜率與截距的陣列及查詢指標，並將起始狀態 `dp[0] = 0` 對應的直線加入凸包。

```typescript
// 直線 l：斜率 = -prefixCost[l]，截距 = dp[l] - k * prefixCost[l]；斜率嚴格遞減。
const hullSlope = new Float64Array(length + 1);
const hullIntercept = new Float64Array(length + 1);
let hullSize = 0;
let queryPointer = 0;

// 起始狀態 dp[0] = 0 貢獻第一條直線。
hullSlope[0] = 0;
hullIntercept[0] = 0;
hullSize = 1;
```

### Step 4：以單調指標查詢目前的最佳直線

逐一處理每個結尾位置，查詢點為該位置的數值前綴和。
由於查詢點嚴格遞增，指標只需單調前進；若先前的移除操作使凸包縮短，需先將指標收回合法範圍。
接著推進指標直到下一條直線不再更優，即可取得最佳直線的值。

```typescript
let currentDp = 0;
for (let end = 1; end <= length; end++) {
  const queryX = prefixNums[end];

  // 查詢的 x 嚴格遞增，因此指標只需單調前進。
  if (queryPointer >= hullSize) {
    queryPointer = hullSize - 1;
  }
  while (
    queryPointer + 1 < hullSize &&
    hullIntercept[queryPointer + 1] + hullSlope[queryPointer + 1] * queryX <=
    hullIntercept[queryPointer] + hullSlope[queryPointer] * queryX
    ) {
    queryPointer++;
  }
  const bestLineValue = hullIntercept[queryPointer] + hullSlope[queryPointer] * queryX;

  // ...
}
```

### Step 5：計算目前狀態的最小成本

將只與結尾相關的項 `prefixNums[end] * prefixCost[end]`、固定懲罰項與最佳直線值相加，即得 `dp[end]`。
若已處理到陣列結尾，便不需再加入新直線，直接跳出迴圈。

```typescript
let currentDp = 0;
for (let end = 1; end <= length; end++) {
  // Step 4：以單調指標查詢目前的最佳直線

  // dp[end] = prefixNums[end] * prefixCost[end] + k * totalCost + 最佳直線值。
  currentDp = queryX * prefixCost[end] + constantPenalty + bestLineValue;

  if (end === length) {
    break;
  }

  // ...
}
```

### Step 6：建立新直線並移除被支配的直線

以目前狀態建立「從 `end` 開始新子陣列」對應的直線。
插入前檢查凸包尾端：若新直線超越倒數第二條直線的交點，不晚於最後一條直線超越它的交點，則最後一條直線永遠不會成為最小值，可直接移除。

```typescript
let currentDp = 0;
for (let end = 1; end <= length; end++) {
  // Step 4：以單調指標查詢目前的最佳直線

  // Step 5：計算目前狀態的最小成本

  // 插入代表「從索引 `end` 開始的子陣列」的直線。
  const newSlope = -prefixCost[end];
  const newIntercept = currentDp - k * prefixCost[end];
  while (hullSize >= 2) {
    const firstSlope = hullSlope[hullSize - 2];
    const firstIntercept = hullIntercept[hullSize - 2];
    const middleSlope = hullSlope[hullSize - 1];
    const middleIntercept = hullIntercept[hullSize - 1];

    // 若新直線超越第一條直線的位置不晚於中間直線，則中間直線為多餘。
    const firstMiddleCross = (middleIntercept - firstIntercept) / (firstSlope - middleSlope);
    const firstNewCross = (newIntercept - firstIntercept) / (firstSlope - newSlope);
    if (firstNewCross <= firstMiddleCross) {
      hullSize--;
    } else {
      break;
    }
  }

  // ...
}
```

### Step 7：將新直線加入凸包尾端

移除所有被支配的直線後，將新直線附加到凸包尾端，供後續狀態查詢使用。

```typescript
let currentDp = 0;
for (let end = 1; end <= length; end++) {
  // Step 4：以單調指標查詢目前的最佳直線

  // Step 5：計算目前狀態的最小成本

  // Step 6：建立新直線並移除被支配的直線

  hullSlope[hullSize] = newSlope;
  hullIntercept[hullSize] = newIntercept;
  hullSize++;
}
```

### Step 8：回傳最終結果

迴圈結束時，`currentDp` 即為切分整個陣列的最小總成本，直接回傳。

```typescript
return currentDp;
```

## 時間複雜度

- 建立前綴和需一次線性掃描，為 $O(n)$；
- 每條直線最多被加入與移除凸包各一次，插入操作攤還為 $O(n)$；
- 查詢指標只會單調前進，所有查詢攤還為 $O(n)$；
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 數值與成本的前綴和陣列皆為 $O(n)$；
- 凸包的斜率與截距陣列皆為 $O(n)$；
- 總空間複雜度為 $O(n)$。

> $O(n)$
