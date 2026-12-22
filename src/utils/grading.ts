/**
 * Vietnamese anatomical term normalization & grading utilities.
 * Rules (Low-strictness formatting, strict full-word accuracy):
 * - Case-insensitive
 * - Accent/diacritic-insensitive (including đ/Đ -> d)
 * - Ignores extra whitespace, hyphens, dashes, and punctuation
 * - Accepts parenthetical variants: full text, text without parens, inline synonym replacement,
 *   or standalone parenthetical synonym when explicitly listed or multi-word synonym.
 * - Requires all words of a valid variant (no partial/too-short matches like "cánh" for "Cánh lớn").
 */

export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[-–—_.,:;!?/\\'"()[\]{}]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates normalized acceptable variants from a canonical Vietnamese label string.
 * Examples:
 * - "Khuyết (lỗ) trên ổ mắt" ->
 *     ["khuyet lo tren o mat", "khuyet tren o mat", "lo tren o mat"]
 * - "Điểm thóp sau bên (điểm sao)" ->
 *     ["diem thop sau ben diem sao", "diem thop sau ben", "diem sao"]
 * - "Rãnh cho vòi nhĩ (hầu nhĩ, Eustach)" ->
 *     ["ranh cho voi nhi hau nhi eustach", "ranh cho voi nhi", "ranh cho hau nhi", "ranh cho eustach"]
 * - "Mặt ổ mắt (xương trán)" ->
 *     ["mat o mat xuong tran", "mat o mat"]
 */
const QUALIFIER_PREFIXES = [
  'xuong ',
  'cac nhanh',
  'nhanh ',
  'manh cua',
  'lo tinh mach canh',
];

export function buildAcceptedVariants(
  canonicalAnswer: string,
  extraAccepted: string[] = [],
): string[] {
  const variants = new Set<string>();

  const addSource = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    // 1. Full string with punctuation/parens treated as spaces
    const fullNorm = normalizeVietnamese(trimmed);
    if (fullNorm) variants.add(fullNorm);

    // 2. If it contains parentheticals (...)
    const parenRegex = /\(([^)]+)\)/g;
    if (parenRegex.test(trimmed)) {
      // 2a. Without parenthetical segments
      const withoutParens = trimmed.replace(/\([^)]*\)/g, ' ');
      const withoutNorm = normalizeVietnamese(withoutParens);
      if (withoutNorm) variants.add(withoutNorm);

      // 2b. Inspect each parenthetical segment
      const matches = [...trimmed.matchAll(/\(([^)]+)\)/g)];
      for (const match of matches) {
        const innerRaw = match[1].trim();
        const innerParts = innerRaw
          .split(/[,;/]/)
          .map((p) => p.trim())
          .filter(Boolean);

        const matchIndex = match.index ?? 0;
        const before = trimmed.slice(0, matchIndex).trim();
        const after = trimmed.slice(matchIndex + match[0].length).trim();

        const beforeWords = before ? before.split(/\s+/) : [];

        // Inline word replacement: e.g. "Khuyết (lỗ) trên ổ mắt", "Ống (lỗ) thị giác", "Đầu (chỏm) mỏm lồi cầu"
        if (beforeWords.length > 0 && after.length > 0) {
          const prefixBeforeLast = beforeWords.slice(0, -1).join(' ');
          for (const part of innerParts) {
            const replaced = [prefixBeforeLast, part, after].filter(Boolean).join(' ');
            const norm = normalizeVietnamese(replaced);
            if (norm) variants.add(norm);
          }
        } else if (beforeWords.length > 0 && after.length === 0) {
          // Trailing parenthetical: e.g. "Điểm thóp sau bên (điểm sao)" or "Rãnh cho vòi nhĩ (hầu nhĩ, Eustach)"
          for (const part of innerParts) {
            const normPart = normalizeVietnamese(part);
            if (!normPart) continue;
            const partWordCount = normPart.split(' ').length;

            // Check if this parenthetical is a bone/branch qualifier like "(xương trán)" or "(nhánh đỉnh)"
            const isBoneOrBranchQualifier =
              QUALIFIER_PREFIXES.some((prefix) => normPart.startsWith(prefix)) &&
              !normPart.startsWith('lo tinh mach canh');

            if (!isBoneOrBranchQualifier && partWordCount >= 2) {
              // Full multi-word synonym: e.g. "điểm sao", "vách mũi xương", "lỗ tĩnh mạch cảnh ở sâu trong hố"
              variants.add(normPart);
            }

            // Also support replacing the tail words of `before` when `before` starts with "rãnh cho"
            const normBefore = normalizeVietnamese(before);
            if (normBefore.startsWith('ranh cho ')) {
              variants.add(normalizeVietnamese(`ranh cho ${part}`));
              variants.add(normalizeVietnamese(`ranh ${part}`));
            }
          }
        }
      }
    }
  };

  addSource(canonicalAnswer);
  for (const extra of extraAccepted) {
    addSource(extra);
  }

  return Array.from(variants);
}

export function checkAnatomyAnswer(
  userInput: string,
  canonicalAnswer: string,
  extraAccepted: string[] = [],
): boolean {
  const normalizedUser = normalizeVietnamese(userInput);
  if (!normalizedUser) return false;

  const acceptedVariants = buildAcceptedVariants(canonicalAnswer, extraAccepted);
  return acceptedVariants.includes(normalizedUser);
}

/**
 * Produces a first-letter hint while preserving word count and Vietnamese initial letters.
 * Example: "Cánh lớn" -> "C... l... (2 từ)"
 */
export function getFirstLetterHint(canonicalAnswer: string): string {
  // Strip parenthetical qualifier for cleaner hint unless short
  const base = canonicalAnswer.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim() || canonicalAnswer.trim();
  const words = base
    .replace(/[-–—.,:;!?/]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return '';
  const initials = words.map((w) => `${w.charAt(0)}...`).join(' ');
  return `${initials} (${words.length} từ)`;
}
