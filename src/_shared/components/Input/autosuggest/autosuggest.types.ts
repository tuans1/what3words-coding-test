import type { AutosuggestSuggestion } from "@what3words/api";
import type { ChangeEvent, ClipboardEvent } from "react";

/** Options for {@link useAutosuggest}. */
export type UseAutosuggestOptions = {
  /** Required what3words API key for `/v3/autosuggest` requests. Apps often pass `import.meta.env.VITE_W3W_API_KEY` or similar. */
  apiKey: string;
  /** Shown before the three words (e.g. `///`). Drives resolved `prefix` on the return value, focus behaviour, and the value after a selection. Defaults to `DEFAULT_PREFIX` in `autosuggest.definitions`. */
  prefix?: string;
  /** Milliseconds to debounce network autosuggest after input changes. Defaults to `DEFAULT_DEBOUNCE_MS` in `autosuggest.definitions`. */
  debounceMs?: number;
  /** Called when the user picks a suggestion. Receives the three-word address **without** the visual prefix. */
  onSelect?: (words: string) => void;
  /** Called on business errors: failed fetch or blur without a committed selection (invalid / empty field). */
  onError?: (error: string) => void;
};

/** Return value of {@link useAutosuggest}: controlled field state, suggestions, and handlers to wire to an `<input>`. */
export type UseAutosuggestReturn = {
  /** Current input string (includes `prefix` when applicable). */
  input: string;
  /** Latest autosuggest results from the API for the current fragment. */
  suggestions: AutosuggestSuggestion[];
  /**
   * `null` until the user selects an item from `suggestions`; then the three-word string (no prefix).
   * Used internally so blur does not clear a committed choice.
   */
  selectedWords: string | null;
  /** True while a debounced autosuggest request is in flight or immediately after a qualifying change (before the debounced call). */
  isLoading: boolean;
  /**
   * User-visible error message, or `null`. Clears automatically after a few seconds when set via the hook’s error path.
   */
  error: string | null;
  /** Attach to the text input: `onChange`. */
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Attach to the text input: `onPaste` (custom paste so what3words fragments get the correct prefix). */
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => void;
  /** Attach to the text input: `onFocus`. Seeds `input` with `prefix` when nothing is selected yet. */
  onFocus: () => void;
  /**
   * Attach to the text input: `onBlur`. If there is no committed `selectedWords`, clears the field and surfaces an invalid-address error.
   */
  onBlur: () => void;
  /** Call when the user clicks a row in `suggestions` (pass the full `AutosuggestSuggestion`). */
  onSelectSuggestion: (item: AutosuggestSuggestion) => void;
  /** Resolved prefix string (same idea as `options.prefix`, including the default). */
  prefix: string;
};
