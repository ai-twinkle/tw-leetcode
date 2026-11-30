/** Largest product ID allowed by the constraints, used to size the direct-index price table */
const MAX_PRODUCT_ID = 200;

class Cashier {
    private readonly discountInterval: number;
    private readonly discountMultiplier: number;
    private readonly priceByProductId: Int32Array;
    private customerCounter: number;

    /**
     * Initializes the cashier with the discount rule and the product price catalog.
     * @param n Every n-th customer receives the discount
     * @param discount Discount percentage applied to the n-th customer's subtotal
     * @param products Product IDs sold in the supermarket
     * @param prices Prices parallel to the products array
     */
    constructor(n: number, discount: number, products: number[], prices: number[]) {
        this.discountInterval = n;
        // Pre-compute the multiplier once so each discounted bill costs one multiplication
        this.discountMultiplier = (100 - discount) / 100;
        this.customerCounter = 0;

        // Direct-index table: product ID -> price, giving O(1) lookups without hashing
        this.priceByProductId = new Int32Array(MAX_PRODUCT_ID + 1);
        const productCount = products.length;
        for (let index = 0; index < productCount; index++) {
            this.priceByProductId[products[index]] = prices[index];
        }
    }

    /**
     * Computes the final bill for the current customer, applying the discount on every n-th customer.
     * @param product Product IDs purchased by the customer
     * @param amount Quantities parallel to the product array
     * @returns The total payable amount after any discount
     */
    getBill(product: number[], amount: number[]): number {
        const priceByProductId = this.priceByProductId;
        const itemCount = product.length;

        // Integer accumulation stays exact (max 200 * 1000 * 1000 = 2e8, well within safe range)
        let subtotal = 0;
        for (let index = 0; index < itemCount; index++) {
            subtotal += amount[index] * priceByProductId[product[index]];
        }

        // Counter-and-reset avoids a modulo and keeps the counter small
        this.customerCounter++;
        if (this.customerCounter === this.discountInterval) {
            this.customerCounter = 0;
            return subtotal * this.discountMultiplier;
        }

        return subtotal;
    }
}

/**
 * Your Cashier object will be instantiated and called as such:
 * var obj = new Cashier(n, discount, products, prices)
 * var param_1 = obj.getBill(product,amount)
 */
