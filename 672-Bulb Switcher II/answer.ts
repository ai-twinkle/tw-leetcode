function flipLights(n: number, presses: number): number {
  // No presses leaves only the initial all-on status
  if (presses === 0) {
    return 1;
  }

  // A single bulb can only be on or off
  if (n === 1) {
    return 2;
  }

  // Two bulbs: one press reaches 3 statuses, two or more reach all 4
  if (n === 2) {
    if (presses === 1) {
      return 3;
    }
    return 4;
  }

  // Three or more bulbs: bulbs 1..3 decide the rest, so the counts are 4, 7, then 8
  if (presses === 1) {
    return 4;
  }
  if (presses === 2) {
    return 7;
  }
  return 8;
}
