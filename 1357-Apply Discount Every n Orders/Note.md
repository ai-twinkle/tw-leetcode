# 1357. Apply Discount Every n Orders

There is a supermarket that is frequented by many customers. 
The products sold at the supermarket are represented as two parallel integer arrays `products` and `prices`, 
where the `i^{th}` product has an ID of `products[i]` and a price of `prices[i]`.

When a customer is paying, their bill is represented as two parallel integer arrays product and amount, 
where the `j^{th}` product they purchased has an ID of `product[j]`, and `amount[j]` is how much of the product they bought. 
Their subtotal is calculated as the sum of each `amount[j] * (price of the j^{th} product)`.

The supermarket decided to have a sale. 
Every `n^{th}` customer paying for their groceries will be given a percentage `discount`. 
The discount amount is given by `discount`, where they will be given discount percent off their subtotal. 
More formally, if their subtotal is `bill`, then they would actually pay `bill * ((100 - discount) / 100)`.

Implement the Cashier class:

- `Cashier(int n, int discount, int[] products, int[] prices)` 
  Initializes the object with `n`, the `discount`, and the `products` and their `prices`.
- `double getBill(int[] product, int[] amount)` 
  Returns the final total of the bill with the discount applied (if any). 
  Answers within `10^-5` of the actual value will be accepted.

**Constraints:**

- `1 <= n <= 10^4`
- `0 <= discount <= 100`
- `1 <= products.length <= 200`
- `prices.length == products.length`
- `1 <= products[i] <= 200`
- `1 <= prices[i] <= 1000`
- The elements in `products` are unique.
- `1 <= product.length <= products.length`
- `amount.length == product.length`
- `product[j]` exists in products.
- `1 <= amount[j] <= 1000`
- The elements of `product` are unique.
- At most `1000` calls will be made to `getBill`.
- Answers within `10^-5` of the actual value will be accepted.

## 基礎思路

本題要求設計一個收銀系統：給定商品目錄與價格，對每位顧客計算帳單總額，且每第 `n` 位顧客可享有指定百分比的折扣。
由於帳單查詢最多可達 1000 次，每次查詢都需要快速完成價格查找與總額計算。

在思考解法時，可掌握以下核心觀察：

- **商品編號範圍極小且固定**：
  商品編號介於 `1` 到 `200` 之間，因此可直接以編號作為索引建立價格對照表，查詢時無需雜湊運算，即可在常數時間取得價格。

- **折扣比例在整個生命週期中不變**：
  折扣百分比於初始化時即已確定，可預先換算成乘數，讓每次需要套用折扣時只需一次乘法。

- **小計可完全以整數精確累加**：
  單筆帳單的最大可能金額遠小於安全整數範圍，因此可先以整數累加小計，只在最後套用折扣時才產生小數，避免累積浮點誤差。

- **折扣判斷本質上是週期計數**：
  每第 `n` 位顧客享有折扣，等同於維護一個循環計數器；達到週期時套用折扣並歸零，可避免取模運算，也讓計數值保持在小範圍內。

依據以上特性，可以採用以下策略：

- **初始化時預先計算折扣乘數，並建立以商品編號直接索引的價格表**。
- **每次結帳時以整數逐項累加小計**。
- **以循環計數判斷是否為第 `n` 位顧客，若是則套用折扣乘數後回傳，否則直接回傳小計**。

此策略讓初始化與每次結帳都只需線性掃描輸入，且查價為常數時間，效能穩定。

## 解題步驟

### Step 1：預先定義商品編號上界常數

先依約束條件定義最大商品編號，作為直接索引價格表的大小依據。

```typescript
/** 由約束條件允許的最大商品 ID，用於決定直接索引價格表的大小 */
const MAX_PRODUCT_ID = 200;
```

### Step 2：宣告類別欄位並初始化折扣相關設定

類別需保存折扣週期、折扣乘數、價格對照表與目前的顧客計數。
建構子先記錄折扣週期，並將折扣百分比預先換算為乘數，使之後每筆折扣帳單只需一次乘法；同時將顧客計數器歸零。

```typescript
class Cashier {
    private readonly discountInterval: number;
    private readonly discountMultiplier: number;
    private readonly priceByProductId: Int32Array;
    private customerCounter: number;

    /**
     * 以折扣規則與商品價格目錄初始化收銀機。
     * @param n 每第 n 位顧客可獲得折扣
     * @param discount 套用於第 n 位顧客小計的折扣百分比
     * @param products 超市販售的商品 ID
     * @param prices 與 products 陣列平行對應的價格
     */
    constructor(n: number, discount: number, products: number[], prices: number[]) {
        this.discountInterval = n;
        // 預先計算一次折扣乘數，使每筆折扣帳單僅需一次乘法
        this.discountMultiplier = (100 - discount) / 100;
        this.customerCounter = 0;

        // ...
    }

    // ...
}
```

### Step 3：建立以商品編號直接索引的價格表

配置一個長度為最大商品編號加一的整數陣列，並將每個商品的價格寫入其編號對應的位置，之後即可在常數時間內以商品編號查得價格。

```typescript
class Cashier {
    // Step 2：宣告類別欄位

    constructor(n: number, discount: number, products: number[], prices: number[]) {
        // Step 2：初始化折扣相關設定

        // 直接索引表：商品 ID -> 價格，無需雜湊即可 O(1) 查詢
        this.priceByProductId = new Int32Array(MAX_PRODUCT_ID + 1);
        const productCount = products.length;
        for (let index = 0; index < productCount; index++) {
            this.priceByProductId[products[index]] = prices[index];
        }
    }

    // ...
}
```

### Step 4：逐項累加顧客的帳單小計

結帳時，先取得價格表與購買項目數，接著逐項以「數量 × 單價」累加小計。由於最大可能小計遠在安全整數範圍內，整數累加可保持完全精確。

```typescript
class Cashier {
    // Step 2：宣告類別欄位並初始化折扣相關設定

    // Step 3：建立以商品編號直接索引的價格表

    /**
     * 計算目前顧客的最終帳單，並對每第 n 位顧客套用折扣。
     * @param product 顧客購買的商品 ID
     * @param amount 與 product 陣列平行對應的購買數量
     * @returns 套用折扣（若有）後的應付總額
     */
    getBill(product: number[], amount: number[]): number {
        const priceByProductId = this.priceByProductId;
        const itemCount = product.length;

        // 整數累加保持精確（最大為 200 * 1000 * 1000 = 2e8，遠在安全範圍內）
        let subtotal = 0;
        for (let index = 0; index < itemCount; index++) {
            subtotal += amount[index] * priceByProductId[product[index]];
        }

        // ...
    }
}
```

### Step 5：以循環計數判斷是否套用折扣並回傳結果

每位顧客結帳時將計數器加一；若剛好達到折扣週期，則將計數器歸零，並回傳套用折扣乘數後的金額。否則直接回傳原始小計。以計數並歸零取代取模運算，也讓計數器維持在小範圍內。

```typescript
class Cashier {
    // Step 2：宣告類別欄位並初始化折扣相關設定

    // Step 3：建立以商品編號直接索引的價格表

    getBill(product: number[], amount: number[]): number {
        // Step 4：逐項累加顧客的帳單小計

        // 以計數並歸零的方式避免取模運算，並讓計數器保持在較小範圍
        this.customerCounter++;
        if (this.customerCounter === this.discountInterval) {
            this.customerCounter = 0;
            return subtotal * this.discountMultiplier;
        }

        return subtotal;
    }
}
```

### Step 6：保留類別的使用方式說明

類別定義之後附有實例化與呼叫方式的說明註解，予以保留。

```typescript
/**
 * 您的 Cashier 物件將以如下方式實例化與呼叫：
 * var obj = new Cashier(n, discount, products, prices)
 * var param_1 = obj.getBill(product,amount)
 */
```

## 時間複雜度

- 設商品目錄長度為 $p$，單次結帳的購買項目數為 $q$，結帳呼叫次數為 $c$；
- 建構子需走訪一次商品目錄以建立價格表，為 $O(p)$；
- 每次結帳需逐項累加小計，每項查價為常數時間，為 $O(q)$；
- 折扣判斷與套用皆為常數時間。
- 總時間複雜度為 $O(p + c \cdot q)$。

> $O(p + c \cdot q)$

## 空間複雜度

- 價格表大小由最大商品編號決定，固定為 201 個元素；
- 其餘僅使用固定數量的變數。
- 總空間複雜度為 $O(1)$。

> $O(1)$
