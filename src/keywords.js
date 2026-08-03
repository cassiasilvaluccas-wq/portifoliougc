function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function containsKeyword(text, keywords) {
  if (!text) return false;
  const normalizedText = normalize(text);
  return keywords.some((keyword) => {
    const normalizedKeyword = normalize(keyword);
    if (normalizedKeyword.includes(' ')) {
      return normalizedText.includes(normalizedKeyword);
    }
    const wordBoundary = new RegExp(`\\b${normalizedKeyword}\\b`);
    return wordBoundary.test(normalizedText);
  });
}

module.exports = { containsKeyword, normalize };
