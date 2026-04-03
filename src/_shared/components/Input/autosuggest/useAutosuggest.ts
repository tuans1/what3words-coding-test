import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
} from "react";
import { type AutosuggestSuggestion } from "@what3words/api";
import { useDebounce } from "../../../hooks/useDebounce";
import { fetchWhat3wordsAutosuggest } from "./autosuggest.api";
import { AUTOSUGGEST_ERROR_MESSAGES, DEFAULT_DEBOUNCE_MS, DEFAULT_PREFIX } from "./autosuggest.definitions";
import type { UseAutosuggestOptions, UseAutosuggestReturn } from "./autosuggest.types";
import { extractWhat3wordsFragment } from "./autosuggest.helper";

export type { UseAutosuggestOptions, UseAutosuggestReturn } from "./autosuggest.types";

export function useAutosuggest({
  apiKey,
  prefix = DEFAULT_PREFIX,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  onSelect,
  onError,
}: UseAutosuggestOptions): UseAutosuggestReturn {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<AutosuggestSuggestion[]>([]);
  const [selectedWords, setSelectedWords] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


  /**
   * Sets visible `error`, forwards to `onError`, and schedules clearing the inline message after a few seconds.
   */
  const onHandleError = useCallback(
    (error: string) => {
      setError(error);
      onError?.(error);
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = setTimeout(() => setError(null), 5000);
    },
    [onError],
  );

  /**
   * Loads suggestions for `value`: extracts a three-word fragment, aborts the previous request, then calls the API.
   * No-ops with empty suggestions if there is no valid fragment. Invoked via debounced `fetchSuggestions` from `useDebounce`.
   */
  const fetchAutosuggest = useCallback(
    async (value: string) => {
      const extracted = extractWhat3wordsFragment(value);

      if (!extracted) {
        setSuggestions([]);
        return;
      }

      try {
        setIsLoading(true);
        const data = await fetchWhat3wordsAutosuggest({
          input: extracted,
          apiKey,
          options: {},
        });

        setSuggestions(data.suggestions ?? []);
        if (data.suggestions.length > 0) setError(null);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        onHandleError(AUTOSUGGEST_ERROR_MESSAGES.FETCH_FAILED);
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, onHandleError],
  );

  /** `fetchAutosuggest` delayed by `debounceMs`; also exposes `clearDebounceTimer` for invalid-input paths. */
  const { debouncedFunc: fetchSuggestions, clearDebounceTimer } = useDebounce({
    delayInMilliseconds: debounceMs,
    func: fetchAutosuggest,
  });

  /**
   * Controlled input change: updates `input`, clears a prior selection, aborts/debounces when the value has no valid fragment,
   * otherwise clears errors and queues debounced autosuggest.
   */
  const onInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInput(newValue);
      setSelectedWords(null);

      const extracted = extractWhat3wordsFragment(newValue);
      if (!extracted) {
        clearDebounceTimer();
        setIsLoading(false);
        setSuggestions([]);
        return;
      }

      setError(null);
      fetchSuggestions(newValue);
      setIsLoading(true);
    },
    [fetchSuggestions, clearDebounceTimer],
  );

  /**
   * Custom paste: builds the next `input` (adds `prefix` to a pasted fragment when the field is empty or fully selected),
   * then runs the same debounced autosuggest path as typing.
   */
  const onPaste = useCallback(
    (e: ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      setSelectedWords(null);
      const pasted = e.clipboardData.getData("text/plain");
      const extracted = extractWhat3wordsFragment(pasted);
      const target = e.currentTarget;
      const start = target.selectionStart ?? 0;
      const end = target.selectionEnd ?? 0;
      const currentValue = target.value;

      const isFullReplace = start === 0 && end === currentValue.length;
      const isEmptyField = currentValue.length === 0;

      let insertion: string;
      if (extracted) {
        insertion =
          isFullReplace || isEmptyField ? `${prefix}${extracted}` : extracted;
      } else {
        insertion = pasted;
      }

      const newValue =
        currentValue.slice(0, start) + insertion + currentValue.slice(end);

      setInput(newValue);
      fetchSuggestions(newValue);
    },
    [prefix, fetchSuggestions],
  );

  /** When nothing is committed yet, seeds `input` with `prefix` so the user starts in the expected format. */
  const onFocus = useCallback(() => {
    if (!selectedWords) setInput(prefix);
  }, [selectedWords, prefix]);

  /**
   * Commits a list choice: stores `selectedWords`, sets `input` to `prefix` + words, clears suggestions, calls `onSelect`.
   */
  const onSelectSuggestion = useCallback(
    (item: AutosuggestSuggestion) => {
      setSelectedWords(item.words);
      setInput(`${prefix}${item.words}`);
      setSuggestions([]);
      onSelect?.(item.words);
    },
    [prefix, onSelect],
  );

  /**
   * If there is no committed `selectedWords`, treats the field as invalid: clears input and suggestions and reports invalid-address via `onHandleError`.
   */
  const onBlur = useCallback(() => {
    if (!selectedWords) {
      setInput("");
      setSuggestions([]);
      setSelectedWords(null);
      onHandleError(AUTOSUGGEST_ERROR_MESSAGES.INVALID_ADDRESS);
    }
  }, [selectedWords, onHandleError]);

  return useMemo(
    () => ({
      input,
      suggestions,
      selectedWords,
      isLoading,
      error,
      prefix,
      onInputChange,
      onPaste,
      onFocus,
      onBlur,
      onSelectSuggestion,
    }),
    [
      input,
      suggestions,
      selectedWords,
      isLoading,
      error,
      prefix,
      onInputChange,
      onPaste,
      onFocus,
      onBlur,
      onSelectSuggestion,
    ],
  );
}
