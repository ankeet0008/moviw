/**
 * Split a text string into an array of React-renderable span elements
 * for GSAP stagger animations.
 *
 * @param {string} text - The text to split
 * @param {'chars' | 'words'} mode - Split by characters or words
 * @param {string} className - Base CSS class for each span
 * @returns {JSX.Element[]}
 */
export function splitTextToSpans(text, mode = 'chars', className = '') {
  if (mode === 'words') {
    return text.split(' ').map((word, i) => ({
      key: `w-${i}`,
      text: word,
      isSpace: false,
    }));
  }

  // Character mode
  const result = [];
  for (let i = 0; i < text.length; i++) {
    result.push({
      key: `c-${i}`,
      text: text[i],
      isSpace: text[i] === ' ',
    });
  }
  return result;
}

/**
 * Generate an inline style object for initial hidden state
 * (before GSAP animates them in)
 */
export const hiddenCharStyle = {
  display: 'inline-block',
  opacity: 0,
  transform: 'translateY(40px) skewY(3deg)',
  willChange: 'transform, opacity',
};

export const visibleCharStyle = {
  display: 'inline-block',
  willChange: 'transform, opacity',
};
