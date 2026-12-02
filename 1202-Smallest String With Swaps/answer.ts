/**
 * Find the root of a node with path halving.
 * @param parent Parent link of every index
 * @param node Index to resolve
 * @returns Root index of the component containing node
 */
function findRoot(parent: Int32Array, node: number): number {
  while (parent[node] !== node) {
    // Path halving: point the node to its grandparent while walking up
    parent[node] = parent[parent[node]];
    node = parent[node];
  }
  return node;
}

/**
 * Return the lexicographically smallest string reachable by swapping along the pairs.
 * @param s Source string of lowercase letters
 * @param pairs Index pairs that may be swapped any number of times
 * @returns Smallest reachable string
 */
function smallestStringWithSwaps(s: string, pairs: number[][]): string {
  const length = s.length;
  const pairCount = pairs.length;

  // No swaps possible, the string is already the answer
  if (pairCount === 0 || length === 1) {
    return s;
  }

  const parent = new Int32Array(length);
  const componentSize = new Int32Array(length);
  for (let index = 0; index < length; index++) {
    parent[index] = index;
    componentSize[index] = 1;
  }

  // Union every pair by component size
  for (let pairIndex = 0; pairIndex < pairCount; pairIndex++) {
    const pair = pairs[pairIndex];
    let rootA = findRoot(parent, pair[0]);
    let rootB = findRoot(parent, pair[1]);
    if (rootA === rootB) {
      continue;
    }
    if (componentSize[rootA] < componentSize[rootB]) {
      const temporary = rootA;
      rootA = rootB;
      rootB = temporary;
    }
    parent[rootB] = rootA;
    componentSize[rootA] += componentSize[rootB];
  }

  // Resolve the final root of each index and count members per root
  const rootOf = new Int32Array(length);
  const groupEnd = new Int32Array(length);
  for (let index = 0; index < length; index++) {
    const root = findRoot(parent, index);
    rootOf[index] = root;
    groupEnd[root]++;
  }

  // Exclusive prefix sum gives each group's start position in the member list
  let runningOffset = 0;
  for (let root = 0; root < length; root++) {
    const size = groupEnd[root];
    groupEnd[root] = runningOffset;
    runningOffset += size;
  }

  // Bucket indices by group; ascending iteration keeps each bucket sorted
  const members = new Int32Array(length);
  for (let index = 0; index < length; index++) {
    members[groupEnd[rootOf[index]]++] = index;
  }

  const result = new Uint8Array(length);
  const letterCount = new Int32Array(26);
  let groupStart = 0;

  for (let root = 0; root < length; root++) {
    const groupStop = groupEnd[root];
    if (groupStop === groupStart) {
      continue;
    }

    // Singleton group keeps its own character
    if (groupStop - groupStart === 1) {
      const onlyIndex = members[groupStart];
      result[onlyIndex] = s.charCodeAt(onlyIndex);
      groupStart = groupStop;
      continue;
    }

    // Counting sort of the group's letters
    for (let position = groupStart; position < groupStop; position++) {
      letterCount[s.charCodeAt(members[position]) - 97]++;
    }

    // Assign letters in ascending order to ascending indices; counts return to zero for reuse
    let letter = 0;
    for (let position = groupStart; position < groupStop; position++) {
      while (letterCount[letter] === 0) {
        letter++;
      }
      letterCount[letter]--;
      result[members[position]] = letter + 97;
    }

    groupStart = groupStop;
  }

  // Build the output string in chunks to stay under the argument limit
  const chunkSize = 8192;
  if (length <= chunkSize) {
    return String.fromCharCode.apply(null, result as unknown as number[]);
  }
  const pieces: string[] = [];
  for (let start = 0; start < length; start += chunkSize) {
    pieces.push(String.fromCharCode.apply(null, result.subarray(start, start + chunkSize) as unknown as number[]));
  }
  return pieces.join("");
}
