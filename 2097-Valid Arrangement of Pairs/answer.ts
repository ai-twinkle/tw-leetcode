/**
 * Arrange pairs so each pair's end equals the next pair's start (Eulerian path).
 * @param pairs - list of [start, end] edges
 * @returns a valid ordering of the pairs
 */
function validArrangement(pairs: number[][]): number[][] {
  const edgeCount = pairs.length;
  const nodeLimit = edgeCount * 2;
  const idByValue = new Map<number, number>();
  const startIdOfEdge = new Int32Array(edgeCount);
  const endIdOfEdge = new Int32Array(edgeCount);
  const outDegree = new Int32Array(nodeLimit + 1);
  const inDegree = new Int32Array(nodeLimit);
  let nodeCount = 0;

  // Compress values to dense ids and count degrees in one pass
  for (let edgeIndex = 0; edgeIndex < edgeCount; edgeIndex++) {
    const pair = pairs[edgeIndex];
    let startId = idByValue.get(pair[0]);
    if (startId === undefined) {
      startId = nodeCount++;
      idByValue.set(pair[0], startId);
    }
    let endId = idByValue.get(pair[1]);
    if (endId === undefined) {
      endId = nodeCount++;
      idByValue.set(pair[1], endId);
    }
    startIdOfEdge[edgeIndex] = startId;
    endIdOfEdge[edgeIndex] = endId;
    outDegree[startId]++;
    inDegree[endId]++;
  }

  // Pick the node with one extra outgoing edge, otherwise any node on a cycle
  let startNode = startIdOfEdge[0];
  for (let node = 0; node < nodeCount; node++) {
    if (outDegree[node] - inDegree[node] === 1) {
      startNode = node;
      break;
    }
  }

  // Build CSR adjacency: edgeOffset[node] .. edgeOffset[node + 1]
  const edgeOffset = new Int32Array(nodeCount + 1);
  for (let node = 0; node < nodeCount; node++) {
    edgeOffset[node + 1] = edgeOffset[node] + outDegree[node];
  }
  const cursor = edgeOffset.slice(0, nodeCount);
  const adjacencyEdges = new Int32Array(edgeCount);
  for (let edgeIndex = 0; edgeIndex < edgeCount; edgeIndex++) {
    adjacencyEdges[cursor[startIdOfEdge[edgeIndex]]++] = edgeIndex;
  }

  // Reset cursor to act as the "next unused edge" pointer per node
  cursor.set(edgeOffset.subarray(0, nodeCount));

  const nodeStack = new Int32Array(edgeCount + 1);
  const edgeStack = new Int32Array(edgeCount + 1);
  const result: number[][] = new Array(edgeCount);
  let writeIndex = edgeCount;
  let stackSize = 1;
  nodeStack[0] = startNode;
  edgeStack[0] = -1;

  // Iterative Hierholzer: emit edges in reverse as nodes become exhausted
  while (stackSize > 0) {
    const node = nodeStack[stackSize - 1];
    const position = cursor[node];
    if (position < edgeOffset[node + 1]) {
      const edgeIndex = adjacencyEdges[position];
      cursor[node] = position + 1;
      nodeStack[stackSize] = endIdOfEdge[edgeIndex];
      edgeStack[stackSize] = edgeIndex;
      stackSize++;
    } else {
      stackSize--;
      const edgeIndex = edgeStack[stackSize];
      if (edgeIndex >= 0) {
        result[--writeIndex] = pairs[edgeIndex];
      }
    }
  }

  return result;
}
