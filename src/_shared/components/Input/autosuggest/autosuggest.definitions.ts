/** Default debounce for autosuggest network calls (ms). */
export const DEFAULT_DEBOUNCE_MS = 300;

/** Default input prefix shown for what3words-style addresses. */
export const DEFAULT_PREFIX = "///";

/** Default visible label when `AutosuggestField` `label` prop is omitted (WCAG accessible name). */
export const DEFAULT_AUTOSUGGEST_FIELD_LABEL = "What3words address";


export const AUTOSUGGEST_ERROR_MESSAGES = {
    FETCH_FAILED: "Something went wrong. Please try again.",
    INVALID_ADDRESS: "No valid what3words address found",
}

export const WORD_SEGMENT = /^\w+$/;

/** Three dot-separated word segments (captures groups for reliable truncation). */
export const WHAT3WORDS_TRIPLE_PATTERN = /(\p{L}+)\.(\p{L}+)\.(\p{L}+)/u;