// Lookup table: one-character strings for each ASCII code, built once and reused by every call
const ASCII_CHARACTER_TABLE: string[] = new Array(128);
for (let characterCode = 0; characterCode < 128; characterCode++) {
  ASCII_CHARACTER_TABLE[characterCode] = String.fromCharCode(characterCode);
}

// Character code of '0', subtracted to turn a digit's code into its value
const DIGIT_ZERO_CODE = 48;

/**
 * Replace every digit at an odd index with shift(previous letter, digit).
 * @param s - String with lowercase letters at even indices and digits at odd indices
 * @returns The string after every digit has been replaced
 */
function replaceDigits(s: string): string {
  const length = s.length;
  let result = "";

  // Handle letter/digit pairs two characters at a time
  let index = 1;
  while (index < length) {
    const letterCode = s.charCodeAt(index - 1);

    // Shifted code = letter code + digit value, where digit value = digit code - '0'
    const shiftedCode = letterCode + s.charCodeAt(index) - DIGIT_ZERO_CODE;

    result += ASCII_CHARACTER_TABLE[letterCode] + ASCII_CHARACTER_TABLE[shiftedCode];
    index += 2;
  }

  // If the length is odd, the last letter has no digit after it
  if ((length & 1) === 1) {
    result += ASCII_CHARACTER_TABLE[s.charCodeAt(length - 1)];
  }

  return result;
}
