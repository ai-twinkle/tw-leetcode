# 3947. Maximum Number of Items From Sale II

You are given a 2D integer array `items`, 
where` items[i] = [factor_i, price_i]` represents the `i^{th}` item. 
You are also given an integer `budget`.

There are unlimited copies of each item available for purchase. 
You may buy any number of copies of any items such that the total cost of the purchased copies is at most `budget`.

After buying items, you may receive free copies according to the following rules:

- Each purchased copy of item `i` can give you at most one free copy of another item `j`.
- The free item must satisfy `i != j` and `factor_i` divides `factor_j`.
- For each ordered pair `(i, j)`, you can receive a free copy of item `j` from purchases of item `i` at most once, regardless of how many copies of item i you buy.
- The same item `j` can be received multiple times for free if it is received from purchases of different item types.

Return the maximum total number of item copies you can obtain, including both purchased copies and free copies, 
while spending at most `budget` on purchased items.

**Constraints:**

- `1 <= items.length <= 10^5`
- `items[i] = [factor_i, price_i]`
- `1 <= factor_i <= items.length`
- `1 <= price_i <= 10^9`
- `1 <= budget <= 10^9`

## 基礎思路

本題要求在預算限制下購買物品，並依照整除關係獲得贈品，最終使取得的物品總數最大化。由於物品數量可達 `10^5`，價格與預算可達 `10^9`，無法以背包式動態規劃枚舉預算，必須從贈品規則的結構中找出可貪婪處理的性質。

在思考解法時，可掌握以下核心觀察：

- **每份購買至多換得一份贈品，且贈品來源受限於整除關係**：
  同一種物品的每份購買只能換一份贈品，且對同一個目標物品只能換一次。因此某物品最多能換得的贈品數量，等於「因數值為其因數值倍數的其他物品數量」。

- **購買某物品的副本可分為兩種性質**：
  在贈品額度用完之前，每買一份等同「花一次價格換兩件物品」（雙份）；額度用完後，每買一份只能換得一件（單份）。

- **單份的最佳選擇永遠是全場最低價**：
  若只是單純購買一件物品，選擇最便宜的物品必然最划算，與其整除關係無關。

- **雙份僅在價格低於兩倍最低價時才有利**：
  若某雙份的價格不低於兩倍最低價，改買兩份最低價單份至少一樣好，因此只需考慮價格低於兩倍最低價的雙份候選。

- **倍數數量可透過調和級數篩法一次求得**：
  先統計每個因數值出現的次數，再對每個出現過的因數值枚舉其所有倍數並累加，整體成本為調和級數等級。

- **總件數可轉換為「預算加上節省量」除以最低價**：
  每採用一份雙份，相較於用最低價買兩件，可視為額外節省了「兩倍最低價減去該雙份價格」的金額，因此總件數可統一換算為等效預算除以最低價。

依據以上特性，可以採用以下策略：

- **統計各因數值的出現次數與全場最低價**。
- **以調和級數篩法計算每個因數值的倍數物品數量**，進而得知每種物品的雙份額度。
- **篩選出真正有利的雙份候選並依價格由低到高排序**。
- **貪婪地從最便宜的雙份開始購買**，在額度與剩餘預算允許下盡量取用，並累積節省量。
- **最後以等效預算除以最低價，得到可取得的最大物品總數**。

此策略將複雜的贈品規則化簡為排序加貪婪的過程，能在大規模輸入下高效求解。

## 解題步驟

### Step 1：初始化物品數量、因數值計數表與最低價格

先取得物品總數，並建立以因數值為索引的計數表；同時準備記錄全場最低價格的變數，初始為無限大。

```typescript
const itemCount = items.length;
const factorCount = new Int32Array(itemCount + 1);
let minimumPrice = Infinity;
```

### Step 2：統計每個因數值的物品數量並找出最低價格

掃描所有物品，將其因數值對應的計數加一，並在過程中持續更新最低價格。

```typescript
// 統計每個因數值對應的物品數量，並找出最低價格
for (let index = 0; index < itemCount; index++) {
  const item = items[index];
  factorCount[item[0]]++;
  if (item[1] < minimumPrice) {
    minimumPrice = item[1];
  }
}
```

### Step 3：以調和級數篩法計算每個因數值的倍數物品數量

對每個實際出現過的因數值，枚舉其所有倍數並累加對應的物品數量，得到「因數值為其倍數的物品總數」。未出現的因數值不會被任何物品使用，可直接略過。

```typescript
// 調和級數篩法：multipleCount[f] = 因數值為 f 之倍數的物品數量
const multipleCount = new Int32Array(itemCount + 1);
for (let factor = 1; factor <= itemCount; factor++) {
  if (factorCount[factor] === 0) {
    continue;
  }
  let total = 0;
  for (let multiple = factor; multiple <= itemCount; multiple += factor) {
    total += factorCount[multiple];
  }
  multipleCount[factor] = total;
}
```

### Step 4：篩選有利的雙份候選並打包為排序鍵

只有同時滿足以下三個條件的物品才值得作為雙份候選：

- 價格低於兩倍最低價（否則不如買兩份最低價單份）；
- 價格不超過預算（否則一份都買不起）；
- 倍數物品數量大於 1（扣除自身後仍有可換的贈品）。

符合條件者，將價格與索引打包成單一精確的雙精度數值。由於索引小於 `131072`，且價格乘上此數後仍在雙精度可精確表示的範圍內，可確保打包與還原皆無誤差。

```typescript
// 「雙份」副本（以價格 p 換得 2 件物品）僅在 p < 2 * minimumPrice 時才有利
const doublePriceLimit = 2 * minimumPrice;
const keys = new Float64Array(itemCount);
let keyCount = 0;
for (let index = 0; index < itemCount; index++) {
  const item = items[index];
  const price = item[1];
  if (price < doublePriceLimit && price <= budget && multipleCount[item[0]] > 1) {
    // 將價格與索引打包成一個精確的雙精度數，以便進行原生數值排序
    keys[keyCount++] = price * 131072 + index;
  }
}
```

### Step 5：對候選鍵進行原生數值排序

取出有效長度的子陣列並排序。由於價格位於打包鍵的高位，排序結果即為依價格由低到高排列。

```typescript
const sortedKeys = keys.subarray(0, keyCount).sort();
```

### Step 6：初始化剩餘預算與累積節省量

`remainingBudget` 追蹤購買雙份後尚餘的預算，`gain` 則累積所有雙份相較於最低價單份所節省的等效金額。

```typescript
let remainingBudget = budget;
let gain = 0;
```

### Step 7：依價格由低到高還原候選，並在預算不足時提前結束

逐一處理排序後的鍵，先以取餘數與整除還原出索引與價格；由於候選已依價格遞增排列，一旦當前價格超過剩餘預算，之後的候選也都買不起，可直接結束迴圈。

```typescript
// 貪婪地取用最便宜的雙份副本；每份會使分子增加 (2 * minimumPrice - price)
for (let position = 0; position < keyCount; position++) {
  const key = sortedKeys[position];
  const index = key % 131072;
  const price = (key - index) / 131072;
  if (price > remainingBudget) {
    break;
  }

  // ...
}
```

### Step 8：在額度與預算允許下盡量取用雙份並累積節省量

該物品的雙份額度為倍數物品數量扣除自身；實際取用份數為「預算可負擔份數」與「雙份額度」兩者的較小值。取用後扣除花費，並將每份節省的等效金額累加至節省量。

```typescript
for (let position = 0; position < keyCount; position++) {
  // Step 7：還原索引與價格，預算不足時提前結束

  const doubleCount = multipleCount[items[index][0]] - 1;
  const affordable = Math.floor(remainingBudget / price);
  const taken = affordable < doubleCount ? affordable : doubleCount;
  remainingBudget -= taken * price;
  gain += taken * (doublePriceLimit - price);
}
```

### Step 9：以等效預算換算最大物品總數

雙份帶來的效益已轉換為節省量，剩餘預算全數以最低價購買單份；因此總件數即為「原預算加上節省量」除以最低價後向下取整。

```typescript
// 剩餘預算以最低價格購買單份副本
return Math.floor((budget + gain) / minimumPrice);
```

## 時間複雜度

- 統計因數值與最低價格需一次線性掃描，為 $O(n)$；
- 調和級數篩法對每個因數值枚舉其倍數，總次數不超過 $n \cdot H_n$，為 $O(n \log n)$；
- 篩選雙份候選需一次線性掃描，為 $O(n)$；
- 排序候選鍵需 $O(n \log n)$；
- 貪婪取用雙份每個候選僅處理一次，為 $O(n)$；
- 總時間複雜度為 $O(n \log n)$。

> $O(n \log n)$

## 空間複雜度

- 因數值計數表與倍數數量表各需 $O(n)$；
- 候選鍵陣列需 $O(n)$，排序使用的子陣列共享同一緩衝區；
- 其餘僅使用固定數量的變數；
- 總空間複雜度為 $O(n)$。

> $O(n)$
