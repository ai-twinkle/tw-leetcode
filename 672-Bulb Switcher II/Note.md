# 672. Bulb Switcher II

There is a room with `n` bulbs labeled from `1` to `n` that all are turned on initially, and four buttons on the wall. 
Each of the four buttons has a different functionality where:

- Button 1: Flips the status of all the bulbs.
- Button 2: Flips the status of all the bulbs with even labels (i.e., `2, 4, ...`).
- Button 3: Flips the status of all the bulbs with odd labels (i.e., `1, 3, ...`).
- Button 4: Flips the status of all the bulbs with a label `j = 3k + 1` where `k = 0, 1, 2, ...` (i.e., `1, 4, 7, 10, ...`).

You must make exactly `presses` button presses in total. For each press, you may pick any of the four buttons to press.

Given the two integers `n` and `presses`, 
return the number of different possible statuses after performing all `presses` button presses.

**Constraints:**

- `1 <= n <= 1000`
- `0 <= presses <= 1000`

## 基礎思路

本題要求在恰好按下指定次數的按鈕後，計算 `n` 顆燈泡可能呈現的不同狀態數量。
由於按壓次數與燈泡數量都可能很大，直接模擬所有按壓序列並不可行，需要從按鈕的作用性質下手。

在思考解法時，可掌握以下核心觀察：

- **按鈕作用可交換且具有自反性**：
  每個按鈕都是翻轉操作，按壓順序不影響結果，且同一按鈕按兩次等於沒按。
  因此最終狀態只取決於每個按鈕被按下次數的奇偶性，四個按鈕至多產生 16 種組合。

- **燈泡狀態具有週期性**：
  四個按鈕分別作用於全部、偶數、奇數與模三餘一的燈泡，整體影響模式每 6 顆循環一次；
  進一步推導可知，第 4 顆以後的燈泡狀態都能由前 3 顆推得，因此只需關注前 3 顆燈泡。

- **前 3 顆燈泡最多只有 8 種狀態**：
  在燈泡數量足夠時，所有可能狀態最多 8 種，而能否全部達成，則受限於按壓次數。

- **按壓次數決定可達的組合範圍**：
  按壓一次只能選擇單一按鈕；按壓兩次可組合出多數狀態，但仍有一種無法達成；按壓三次以上則可透過抵銷與組合涵蓋全部狀態。

- **燈泡數量過少時狀態空間縮小**：
  只有 1 顆或 2 顆燈泡時，可能的狀態數本身就受燈泡數量限制，需個別處理。

依據以上特性，可以採用以下策略：

- **先處理不按任何按鈕的情況**，此時只有初始狀態一種。
- **依燈泡數量分為 1 顆、2 顆與 3 顆以上三種情境**，分別對應不同的狀態上限。
- **在每種情境中，再依按壓次數直接回傳預先推導出的狀態數**。

此策略將問題化為常數次的分類判斷，無需任何模擬。

## 解題步驟

### Step 1：處理沒有任何按壓的情況

若按壓次數為 0，燈泡維持全亮的初始狀態，只有一種可能。

```typescript
// 沒有任何按壓時，只會維持初始的全亮狀態
if (presses === 0) {
  return 1;
}
```

### Step 2：處理只有一顆燈泡的情況

只有一顆燈泡時，只要至少按壓一次，就能讓燈泡呈現亮或暗，因此狀態數為 2。

```typescript
// 單顆燈泡只可能是亮或暗
if (n === 1) {
  return 2;
}
```

### Step 3：處理兩顆燈泡的情況

兩顆燈泡共有 4 種可能狀態。按壓一次時，四個按鈕只能產生其中 3 種；按壓兩次以上時，即可達成全部 4 種。

```typescript
// 兩顆燈泡：按壓一次可達 3 種狀態，兩次以上可達全部 4 種
if (n === 2) {
  if (presses === 1) {
    return 3;
  }
  return 4;
}
```

### Step 4：處理三顆以上燈泡的情況

燈泡數量達 3 顆以上時，所有燈泡的狀態都由前 3 顆決定，最多 8 種。
按壓一次時四個按鈕各自產生不同狀態，共 4 種；按壓兩次時可組合出 7 種；
按壓三次以上則可達成全部 8 種。

```typescript
// 三顆以上燈泡：第 1 到 3 顆燈泡決定其餘燈泡，因此狀態數依序為 4、7、8
if (presses === 1) {
  return 4;
}
if (presses === 2) {
  return 7;
}
return 8;
```

## 時間複雜度

- 只進行固定次數的條件判斷；
- 不隨燈泡數量或按壓次數增加任何運算。
- 總時間複雜度為 $O(1)$。

> $O(1)$

## 空間複雜度

- 不使用任何額外變數或資料結構；
- 僅直接回傳常數結果。
- 總空間複雜度為 $O(1)$。

> $O(1)$
