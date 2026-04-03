import { WHAT3WORDS_TRIPLE_PATTERN, WORD_SEGMENT } from "./autosuggest.definitions";


/**
 * Extracts exactly three dot-separated word segments.
 * For strings like "also.both.backalso.both.ba", returns only "also.both.backalso" (first triple), not a later match such as "backalso.both.ba".
 */
export function extractWhat3wordsFragment(text: string): string | null {
    const trimmed = text.trim();

    const isPlainDotSeparated =
        trimmed.length > 0 &&
        !trimmed.includes("..") &&
        /^[\w.]+$/.test(trimmed);

    if (isPlainDotSeparated) {
        const parts = trimmed.split(".").filter((p) => p.length > 0);
        if (
            parts.length >= 3 &&
            parts.slice(0, 3).every((p) => WORD_SEGMENT.test(p))
        ) {
            return `${parts[0]}.${parts[1]}.${parts[2]}`;
        }
        return null;
    }

    const match = WHAT3WORDS_TRIPLE_PATTERN.exec(trimmed);
    if (!match) return null;
    return `${match[1]}.${match[2]}.${match[3]}`;
}