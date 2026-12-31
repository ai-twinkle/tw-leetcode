function findCenter(edges: number[][]): number {
  // The center is the only node shared by every edge, so the first two edges are enough
  const firstEdge = edges[0];
  const secondEdge = edges[1];
  const candidate = firstEdge[0];

  // If the first endpoint of edge 0 appears in edge 1, it is the center
  if (candidate === secondEdge[0] || candidate === secondEdge[1]) {
    return candidate;
  }

  // Otherwise the other endpoint of edge 0 must be the center
  return firstEdge[1];
}
