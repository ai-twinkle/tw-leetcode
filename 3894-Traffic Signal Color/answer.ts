function trafficSignal(timer: number): string {
  // Most of the constraint range (91..1000) is invalid, so reject it first with a single comparison
  if (timer > 90) {
    return "Invalid";
  }

  // 31..90 is Red
  if (timer > 30) {
    return "Red";
  }

  // Exact match for Orange
  if (timer === 30) {
    return "Orange";
  }

  // Exact match for Green
  if (timer === 0) {
    return "Green";
  }

  // 1..29 falls outside every rule
  return "Invalid";
}
