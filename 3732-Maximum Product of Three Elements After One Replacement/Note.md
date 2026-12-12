# 3732. Maximum Product of Three Elements After One Replacement

You are given an integer array `nums`.

You must replace exactly one element in the array with any integer value in the range `[-10^5, 10^5]` (inclusive).

After performing this single replacement, determine the maximum possible product of any three elements at distinct indices from the modified array.

Return an integer denoting the maximum product achievable.

**Constraints:**

- `3 <= nums.length <= 10^5`
- `-10^5 <= nums[i] <= 10^5`

## 基礎思路

本題要求在陣列中恰好替換一個元素為 `[-10^5, 10^5]` 內的任意整數，之後從修改後的陣列中選出三個不同索引的元素，使乘積最大。
由於陣列長度可達 `10^5`，必須以線性時間完成。

在思考解法時，可掌握以下核心觀察：

- **替換的元素一定要放進三元組中**：
  被替換的元素可取到幅度上限 `10^5`，而原陣列中任何元素的幅度都不超過此值。因此讓替換值參與乘積，絕不會比只用原始元素差。

- **替換值的正負號可自由選擇**：
  另外兩個原始元素的乘積無論正負，都能透過替換值選擇 `+10^5` 或 `-10^5` 讓總乘積變為非負。因此只需在意另外兩數的「絕對值」，不必管它們的符號。

- **問題化簡為找出兩個最大的絕對值**：
  最大乘積等於「原陣列中絕對值最大的兩個數之幅度乘積」再乘上 `10^5`。由於陣列長度至少為 3，必定還有第三個元素可以被替換，不會與這兩數衝突。

- **達到上限時可提前結束**：
  若第二大的幅度已等於約束上限 `10^5`，後續元素不可能再讓答案變大，可直接停止掃描。

依據以上特性，可以採用以下策略：

- **單次線性掃描，維護目前最大與次大的絕對值**。
- **兩者皆觸及上限時提前終止掃描**。
- **最終以兩個最大幅度乘上替換值的幅度上限，作為答案**。

此策略僅需一次遍歷與常數額外空間，即可求得最大乘積。

## 解題步驟

### Step 1：記錄陣列長度與替換值的幅度上限

先取得陣列長度，並定義替換元素可取得的最大幅度，也就是約束上限 `10^5`。

```typescript
const length = nums.length;
const replacementMagnitude = 100000;
```

### Step 2：初始化最大與次大的絕對值

由於絕對值必為非負，以 `0` 作為兩個追蹤值的初始下限是安全的。

```typescript
// 追蹤兩個最大的絕對值；由於絕對值必為非負，0 是安全的初始下限
let largestMagnitude = 0;
let secondLargestMagnitude = 0;
```

### Step 3：逐一掃描元素並計算其絕對值

遍歷整個陣列，對每個元素以分支判斷取得其絕對值，避免呼叫 `Math.abs` 的額外開銷。

```typescript
for (let index = 0; index < length; index++) {
  const value = nums[index];

  // 以分支方式計算絕對值，避免呼叫 Math.abs 的額外開銷
  const magnitude = value < 0 ? -value : value;

  // ...
}
```

### Step 4：更新最大與次大的絕對值

只有當目前幅度大於次大值時才需要更新：

- 若同時大於最大值，原最大值降為次大，目前幅度成為新的最大值；
- 否則目前幅度直接取代次大值。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：計算目前元素的絕對值

  if (magnitude > secondLargestMagnitude) {
    if (magnitude > largestMagnitude) {
      secondLargestMagnitude = largestMagnitude;
      largestMagnitude = magnitude;
    } else {
      secondLargestMagnitude = magnitude;
    }

    // ...
  }
}
```

### Step 5：兩個追蹤值皆達上限時提前結束

若次大值已等於約束上限 `10^5`，代表最大與次大都已達到可能的最大幅度。後續元素無法再改善答案，可直接跳出迴圈。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：計算目前元素的絕對值

  if (magnitude > secondLargestMagnitude) {
    // Step 4：更新最大與次大的絕對值

    // 兩個追蹤值皆已觸及約束上限，之後的元素都無法再改善答案
    if (secondLargestMagnitude === replacementMagnitude) {
      break;
    }
  }
}
```

### Step 6：以兩個最大幅度乘上替換值的幅度，回傳答案

被替換的元素取 `±100000`，並選擇能讓乘積為正的符號。因此最大乘積即為兩個最大絕對值與替換幅度三者之積。

```typescript
// 被替換的元素取 ±100000，並選擇能使乘積為正的符號
return largestMagnitude * secondLargestMagnitude * replacementMagnitude;
```

## 時間複雜度

- 對陣列進行一次線性掃描，每個元素僅做常數次比較與更新；
- 提前終止只會減少掃描次數，不影響最壞情況。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 僅使用固定數量的變數追蹤最大與次大的絕對值；
- 無任何額外陣列或動態空間。
- 總空間複雜度為 $O(1)$。

> $O(1)$
