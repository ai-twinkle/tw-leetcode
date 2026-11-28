function maximumSaleItems(items: number[][], budget: number): number {
  const itemCount = items.length;
  const factorCount = new Int32Array(itemCount + 1);
  let minimumPrice = Infinity;

  // Count items per factor value and find the cheapest price
  for (let index = 0; index < itemCount; index++) {
    const item = items[index];
    factorCount[item[0]]++;
    if (item[1] < minimumPrice) {
      minimumPrice = item[1];
    }
  }

  // Harmonic sieve: multipleCount[f] = number of items whose factor is a multiple of f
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

  // A "double" copy (2 items for price p) only helps when p < 2 * minimumPrice
  const doublePriceLimit = 2 * minimumPrice;
  const keys = new Float64Array(itemCount);
  let keyCount = 0;
  for (let index = 0; index < itemCount; index++) {
    const item = items[index];
    const price = item[1];
    if (price < doublePriceLimit && price <= budget && multipleCount[item[0]] > 1) {
      // Pack price and index into one exact double for a native numeric sort
      keys[keyCount++] = price * 131072 + index;
    }
  }
  const sortedKeys = keys.subarray(0, keyCount).sort();

  let remainingBudget = budget;
  let gain = 0;

  // Greedily take the cheapest double copies; each adds (2 * minimumPrice - price) to the numerator
  for (let position = 0; position < keyCount; position++) {
    const key = sortedKeys[position];
    const index = key % 131072;
    const price = (key - index) / 131072;
    if (price > remainingBudget) {
      break;
    }
    const doubleCount = multipleCount[items[index][0]] - 1;
    const affordable = Math.floor(remainingBudget / price);
    const taken = affordable < doubleCount ? affordable : doubleCount;
    remainingBudget -= taken * price;
    gain += taken * (doublePriceLimit - price);
  }

  // Leftover budget buys single copies at the minimum price
  return Math.floor((budget + gain) / minimumPrice);
}
