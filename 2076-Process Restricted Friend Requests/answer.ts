function friendRequests(n: number, restrictions: number[][], requests: number[][]): boolean[] {
  const restrictionCount = restrictions.length;
  const requestCount = requests.length;

  // Flatten the restrictions into typed arrays for fast reads that stay in cache
  const restrictedFirst = new Int32Array(restrictionCount);
  const restrictedSecond = new Int32Array(restrictionCount);
  for (let index = 0; index < restrictionCount; index++) {
    const pair = restrictions[index];
    restrictedFirst[index] = pair[0];
    restrictedSecond[index] = pair[1];
  }

  // rootOf[i] is always the exact current root, so a lookup is O(1) and needs no find()
  const rootOf = new Int32Array(n);
  // nextMember forms a circular linked list of every member in each component
  const nextMember = new Int32Array(n);
  const componentSize = new Int32Array(n);
  for (let person = 0; person < n; person++) {
    rootOf[person] = person;
    nextMember[person] = person;
    componentSize[person] = 1;
  }

  const result: boolean[] = new Array(requestCount);

  for (let requestIndex = 0; requestIndex < requestCount; requestIndex++) {
    const request = requests[requestIndex];
    let firstRoot = rootOf[request[0]];
    let secondRoot = rootOf[request[1]];

    // Already in the same group, so the request always succeeds
    if (firstRoot === secondRoot) {
      result[requestIndex] = true;
      continue;
    }

    // A restriction is broken only if its two ends sit in the two groups being merged
    let isAllowed = true;
    for (let index = 0; index < restrictionCount; index++) {
      const rootX = rootOf[restrictedFirst[index]];
      const rootY = rootOf[restrictedSecond[index]];
      if ((rootX === firstRoot && rootY === secondRoot) || (rootX === secondRoot && rootY === firstRoot)) {
        isAllowed = false;
        break;
      }
    }

    result[requestIndex] = isAllowed;
    if (!isAllowed) {
      continue;
    }

    // Merge by size so the smaller group is relabeled (O(n log n) relabels in total)
    if (componentSize[firstRoot] < componentSize[secondRoot]) {
      const temporary = firstRoot;
      firstRoot = secondRoot;
      secondRoot = temporary;
    }

    // Relabel every member of the smaller group to point at the larger root
    let member = secondRoot;
    do {
      rootOf[member] = firstRoot;
      member = nextMember[member];
    } while (member !== secondRoot);

    // Swapping the next pointers joins the two circular member lists into one
    const temporaryNext = nextMember[firstRoot];
    nextMember[firstRoot] = nextMember[secondRoot];
    nextMember[secondRoot] = temporaryNext;

    componentSize[firstRoot] += componentSize[secondRoot];
  }

  return result;
}
