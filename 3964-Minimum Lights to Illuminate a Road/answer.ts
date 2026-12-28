function minLights(lights: number[]): number {
  const roadLength = lights.length;
  const lastIndex = roadLength - 1;

  // farthestEndByStart[left] = (farthest right edge of any bulb starting at left) + 1, 0 means none
  const farthestEndByStart = new Int32Array(roadLength);

  for (let position = 0; position < roadLength; position++) {
    const radius = lights[position];
    if (radius === 0) {
      continue;
    }

    // Clamp the illuminated interval to the road boundaries
    const leftEdge = position - radius < 0 ? 0 : position - radius;
    const rightEdgeExclusive = (position + radius > lastIndex ? lastIndex : position + radius) + 1;

    if (rightEdgeExclusive > farthestEndByStart[leftEdge]) {
      farthestEndByStart[leftEdge] = rightEdgeExclusive;
    }
  }

  let litUntilExclusive = 0;
  let additionalBulbCount = 0;

  for (let position = 0; position < roadLength; position++) {
    // Extend the lit range with any bulb whose interval starts here
    const candidateEnd = farthestEndByStart[position];
    if (candidateEnd > litUntilExclusive) {
      litUntilExclusive = candidateEnd;
    }

    // Dark position: place a bulb at position + 1 to light position .. position + 2
    if (position >= litUntilExclusive) {
      additionalBulbCount++;
      litUntilExclusive = position + 3;
    }
  }

  return additionalBulbCount;
}
