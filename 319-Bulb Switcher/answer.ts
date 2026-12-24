function bulbSwitch(n: number): number {
  // sqrt(10^9) is about 31623, well within int32, so "| 0" truncates faster than Math.floor
  return Math.sqrt(n) | 0;
}
