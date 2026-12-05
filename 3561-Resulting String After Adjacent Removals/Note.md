# 3561. Resulting String After Adjacent Removals

You are given a string `s` consisting of lowercase English letters.

You must repeatedly perform the following operation while the string `s` has at least two consecutive characters:

- Remove the leftmost pair of adjacent characters in the string that are consecutive in the alphabet, 
  in either order (e.g., `'a'` and `'b'`, or `'b'` and `'a'`).
- Shift the remaining characters to the left to fill the gap.

Return the resulting string after no more operations can be performed.

Note: Consider the alphabet as circular, thus `'a'` and `'z'` are consecutive.

**Constraints:**

- `1 <= s.length <= 10^5`
- `s` consists only of lowercase English letters.

## 基礎思路

本題要求反覆移除字串中「最左側」的一對相鄰、且在字母表上連續的字元，其中 `'a'` 與 `'z'` 也視為連續，直到無法再移除為止，最後回傳剩下的字串。
由於字串長度可達 $10^5$，若每次都從頭掃描並實際刪除字元，最壞情況會退化為平方等級，因此需要更有效率的策略。

在思考解法時，可掌握以下核心觀察：

- **移除操作具有「相消」的性質**：
  一對連續字元被移除後，原本被隔開的左右兩側會變成相鄰，可能產生新的可移除配對。這與括號匹配的相消行為相同。

- **由左至右掃描時，已處理的前綴必定處於穩定狀態**：
  若已處理的前綴中不存在任何可移除的相鄰配對，那麼新加入的字元只可能與前綴的最後一個字元形成配對。此時這對字元就是整個字串中最左側的可移除配對。

- **判斷是否連續只需比較字元差值**：
  兩個字母在字母表中相鄰時，差值為 `±1`。循環邊界的 `'a'` 與 `'z'` 差值為 `±25`，同樣視為相鄰。

- **輸出長度可能很大，需注意字串轉換的成本**：
  將大量字元代碼一次轉換為字串時，可能超過函數參數數量的上限，因此需要分批處理。

依據以上特性，可以採用以下策略：

- **以堆疊模擬整個移除過程**：逐一讀入字元，若與堆疊頂端連續就彈出頂端，抵銷這對字元；否則將其壓入堆疊。
- **以固定大小的位元組緩衝區作為堆疊**，避免動態配置的額外成本。
- **最後將堆疊中剩餘的字元分塊轉回字串**，避免一次轉換過多字元造成呼叫堆疊溢位。

此策略只需線性掃描一次，就能得到與逐次移除最左配對完全相同的結果。

## 解題步驟

### Step 1：處理輔助的字元代碼解碼函數

我們需要一個能把位元組緩衝區中的字元代碼轉回字串的工具函數。為了避免單次傳入過多參數而超出呼叫堆疊限制，此函數以固定大小的區塊為單位逐段轉換，再串接成完整字串。

```typescript
/**
 * 以分塊方式將字元代碼範圍解碼為字串，以避免超出呼叫堆疊限制。
 * @param characterCodes - 存放字元代碼的緩衝區。
 * @param length - 緩衝區開頭有效代碼的數量。
 * @returns 解碼後的字串。
 */
function decodeCharacterCodes(characterCodes: Uint8Array, length: number): string {
  const chunkSize = 8192;
  let result = "";

  for (let start = 0; start < length; start += chunkSize) {
    const end = start + chunkSize < length ? start + chunkSize : length;
    // 每次只轉換一個有界的區塊，讓 apply() 的參數數量保持在小範圍內
    result += String.fromCharCode.apply(
      null,
      characterCodes.subarray(start, end) as unknown as number[]
    );
  }

  return result;
}
```

### Step 2：初始化堆疊與其大小

在主函數中，先取得字串長度，並配置一個與輸入等長的位元組緩衝區作為堆疊。`stackSize` 記錄目前堆疊內有效字元的數量。

```typescript
const length = s.length;
const stack = new Uint8Array(length);
let stackSize = 0;
```

### Step 3：逐字讀入並與堆疊頂端嘗試相消

從左至右逐一讀取字元代碼。若堆疊不為空，就計算目前字元與堆疊頂端字元的差值。差值為 `±1`，或為循環邊界的 `±25` 時，代表兩者在字母表上連續，這時彈出堆疊頂端完成相消，並略過目前字元。

```typescript
for (let index = 0; index < length; index++) {
  const currentCode = s.charCodeAt(index);

  if (stackSize > 0) {
    const difference = currentCode - stack[stackSize - 1];

    // 相鄰字母的差值為 1，或循環的 'a'/'z' 配對差值為 25
    if (
      difference === 1 || difference === -1 ||
      difference === 25 || difference === -25
    ) {
      stackSize--;
      continue;
    }
  }

  // ...
}
```

### Step 4：無法相消時將目前字元壓入堆疊

若目前字元無法與堆疊頂端相消，或堆疊本身為空，就將它壓入堆疊，等待與之後的字元比較。

```typescript
for (let index = 0; index < length; index++) {
  // Step 3：讀入字元並嘗試與堆疊頂端相消

  stack[stackSize] = currentCode;
  stackSize++;
}
```

### Step 5：堆疊為空時直接回傳空字串

若所有字元都已相消，堆疊內沒有任何剩餘字元，就不需要解碼，直接回傳空字串。

```typescript
// 沒有任何字元留下，因此略過解碼
if (stackSize === 0) {
  return "";
}
```

### Step 6：將堆疊剩餘字元解碼為最終結果

堆疊中剩下的字元依序就是無法再移除的結果，交給輔助函數分塊轉回字串後回傳。

```typescript
return decodeCharacterCodes(stack, stackSize);
```

## 時間複雜度

- 主迴圈對每個字元只處理一次，每次的比較、彈出或壓入都是常數時間，共 $O(n)$。
- 解碼時，每個剩餘字元只轉換一次，最多 $O(n)$。
- 總時間複雜度為 $O(n)$。

> $O(n)$

## 空間複雜度

- 堆疊緩衝區與輸入等長，需要 $O(n)$。
- 解碼產生的結果字串最多 $O(n)$。
- 總空間複雜度為 $O(n)$。

> $O(n)$
