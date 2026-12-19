function isPrefixString(s: string, words: string[]): boolean {
  const targetLength = s.length;
  let concatenated = "";

  for (const word of words) {
    concatenated += word;

    // Stop once the built string is at least as long as the target
    if (concatenated.length >= targetLength) {
      break;
    }
  }

  // A single comparison covers equal, longer, and shorter cases
  return concatenated === s;
}
