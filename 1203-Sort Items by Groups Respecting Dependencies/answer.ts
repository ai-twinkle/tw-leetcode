function sortItems(n: number, m: number, group: number[], beforeItems: number[][]): number[] {
  // Give every ungrouped item its own private group id
  const groupOf = new Int32Array(n);
  let groupCount = m;
  for (let item = 0; item < n; item++) {
    const groupId = group[item];
    if (groupId === -1) {
      groupOf[item] = groupCount++;
    } else {
      groupOf[item] = groupId;
    }
  }

  // Count out-degrees for item edges and cross-group edges (CSR sizing)
  const itemOffset = new Int32Array(n + 1);
  const groupOffset = new Int32Array(groupCount + 1);
  const itemInDegree = new Int32Array(n);
  const groupInDegree = new Int32Array(groupCount);
  let totalEdges = 0;
  let crossEdges = 0;
  for (let item = 0; item < n; item++) {
    const predecessors = beforeItems[item];
    const length = predecessors.length;
    if (length === 0) {
      continue;
    }
    const targetGroup = groupOf[item];
    totalEdges += length;
    itemInDegree[item] = length;
    for (let index = 0; index < length; index++) {
      const previous = predecessors[index];
      itemOffset[previous + 1]++;
      const sourceGroup = groupOf[previous];
      if (sourceGroup !== targetGroup) {
        groupOffset[sourceGroup + 1]++;
        groupInDegree[targetGroup]++;
        crossEdges++;
      }
    }
  }

  // Prefix sums turn counts into CSR start offsets
  for (let index = 0; index < n; index++) {
    itemOffset[index + 1] += itemOffset[index];
  }
  for (let index = 0; index < groupCount; index++) {
    groupOffset[index + 1] += groupOffset[index];
  }

  // Fill adjacency arrays using moving cursors
  const itemAdjacency = new Int32Array(totalEdges);
  const groupAdjacency = new Int32Array(crossEdges);
  const itemCursor = itemOffset.slice(0, n);
  const groupCursor = groupOffset.slice(0, groupCount);
  for (let item = 0; item < n; item++) {
    const predecessors = beforeItems[item];
    const length = predecessors.length;
    const targetGroup = groupOf[item];
    for (let index = 0; index < length; index++) {
      const previous = predecessors[index];
      itemAdjacency[itemCursor[previous]++] = item;
      const sourceGroup = groupOf[previous];
      if (sourceGroup !== targetGroup) {
        groupAdjacency[groupCursor[sourceGroup]++] = targetGroup;
      }
    }
  }

  // Kahn's algorithm over all items (global order respects every constraint)
  const itemOrder = new Int32Array(n);
  let itemTail = 0;
  for (let item = 0; item < n; item++) {
    if (itemInDegree[item] === 0) {
      itemOrder[itemTail++] = item;
    }
  }
  for (let head = 0; head < itemTail; head++) {
    const current = itemOrder[head];
    const end = itemOffset[current + 1];
    for (let edge = itemOffset[current]; edge < end; edge++) {
      const next = itemAdjacency[edge];
      if (--itemInDegree[next] === 0) {
        itemOrder[itemTail++] = next;
      }
    }
  }
  if (itemTail !== n) {
    return [];
  }

  // Kahn's algorithm over groups using only cross-group edges
  const groupOrder = new Int32Array(groupCount);
  let groupTail = 0;
  for (let groupId = 0; groupId < groupCount; groupId++) {
    if (groupInDegree[groupId] === 0) {
      groupOrder[groupTail++] = groupId;
    }
  }
  for (let head = 0; head < groupTail; head++) {
    const current = groupOrder[head];
    const end = groupOffset[current + 1];
    for (let edge = groupOffset[current]; edge < end; edge++) {
      const next = groupAdjacency[edge];
      if (--groupInDegree[next] === 0) {
        groupOrder[groupTail++] = next;
      }
    }
  }
  if (groupTail !== groupCount) {
    return [];
  }

  // Bucket start position of each group following the group order
  const groupSize = new Int32Array(groupCount);
  for (let item = 0; item < n; item++) {
    groupSize[groupOf[item]]++;
  }
  const groupStart = new Int32Array(groupCount);
  let position = 0;
  for (let index = 0; index < groupCount; index++) {
    const groupId = groupOrder[index];
    groupStart[groupId] = position;
    position += groupSize[groupId];
  }

  // Stable counting placement keeps the item order inside each group
  const result: number[] = new Array(n);
  for (let index = 0; index < n; index++) {
    const item = itemOrder[index];
    result[groupStart[groupOf[item]]++] = item;
  }
  return result;
}
