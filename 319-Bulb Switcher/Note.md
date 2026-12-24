# 319. Bulb Switcher

There are `n` bulbs that are initially off. 
You first turn on all the bulbs, then you turn off every second bulb.

On the third round, you toggle every third bulb (turning on if it's off or turning off if it's on). 
For the $i^{th}$ round, you toggle every `i` bulb. 
For the $n^{th}$ round, you only toggle the last bulb.

Return the number of bulbs that are on after `n` rounds.

**Constraints:**

- `0 <= n <= 10^9`

## 基礎思路

本題描述一連串的開關操作：第 1 輪切換所有燈泡，第 2 輪切換每第 2 顆，依此類推，第 i 輪切換每第 i 顆。
要求所有輪次結束後仍亮著的燈泡數量。由於燈泡總數最多可達 $10^9$，逐輪模擬完全不可行，必須從數學性質直接推得答案。

在思考解法時，可掌握以下核心觀察：

- **每顆燈泡被切換的次數等於其編號的因數個數**：
  第 i 輪會切換所有編號為 i 的倍數的燈泡，因此某顆燈泡在第 d 輪被切換，若且唯若 d 整除其編號。

- **燈泡最終狀態只取決於切換次數的奇偶性**：
  燈泡初始為關閉，切換奇數次後為亮，切換偶數次後為暗。

- **因數通常成對出現**：
  對於任一因數 d，其對應的另一個因數為「編號 ÷ d」，兩者成對，使因數總數為偶數；
  唯有當兩者相等時，即編號為完全平方數，該因數不成對，因數總數才為奇數。

- **問題可轉化為計數完全平方數**：
  最終仍亮著的燈泡，恰好是編號為完全平方數者，因此答案等於不超過燈泡總數的完全平方數個數，也就是燈泡總數平方根的整數部分。

依據以上特性，可以採用以下策略：

- **完全捨棄模擬，直接計算燈泡總數的平方根並取整數部分**。
- **因為平方根結果遠小於 32 位元整數上限，可用位元運算進行截斷**，效能略優於一般的向下取整函式。

此策略將原本龐大的模擬問題化簡為單次數學運算，能在常數時間內得到答案。

## 解題步驟

### Step 1：以平方根的整數部分作為答案

只有編號為完全平方數的燈泡會被切換奇數次而保持亮著，而不超過 `n` 的完全平方數個數即為 $\lfloor \sqrt{n} \rfloor$。
由於 $\sqrt{10^9} \approx 31623$，結果必定落在 32 位元整數範圍內，因此可用 `| 0` 進行向零截斷，取代 `Math.floor`。

```typescript
// sqrt(10^9) 約為 31623，遠在 int32 範圍內，因此使用「| 0」截斷會比 Math.floor 更快
return Math.sqrt(n) | 0;
```

## 時間複雜度

- 僅執行一次平方根運算與一次位元截斷；
- 兩者皆為常數時間操作，與 `n` 的大小無關。
- 總時間複雜度為 $O(1)$。

> $O(1)$

## 空間複雜度

- 不使用任何額外變數或資料結構；
- 僅回傳單一數值。
- 總空間複雜度為 $O(1)$。

> $O(1)$
