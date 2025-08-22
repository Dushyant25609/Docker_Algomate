/**
 * Utility functions for string manipulation
 */

/**
 * Generates a random word of specified length using alphabetic characters
 * @param length The desired length of the random word
 * @returns A random string of the specified length
 */
export const generateRandomWord = (length: number): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};
