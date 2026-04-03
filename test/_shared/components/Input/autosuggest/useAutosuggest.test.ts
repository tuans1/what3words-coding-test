import { act, renderHook, waitFor } from "@testing-library/react";
import type { ChangeEvent, ClipboardEvent } from "react";
import type { AutosuggestSuggestion } from "@what3words/api";
import { AUTOSUGGEST_ERROR_MESSAGES, DEFAULT_PREFIX } from "../../../../../src/_shared/components/Input/autosuggest/autosuggest.definitions";
import { useAutosuggest } from "../../../../../src/_shared/components/Input/autosuggest/useAutosuggest";

jest.mock("../../../../../src/_shared/hooks/useDebounce", () => ({
  useDebounce: <TArgs extends unknown[]>({
    func,
  }: {
    func: (...args: TArgs) => void | Promise<void>;
  }) => ({
    debouncedFunc: (...args: TArgs) => {
      void func(...args);
    },
    clearDebounceTimer: jest.fn(),
  }),
}));

const API_KEY = "test-api-key";

function createChangeEvent(value: string): ChangeEvent<HTMLInputElement> {
  return {
    target: { value },
  } as ChangeEvent<HTMLInputElement>;
}

function createPasteEvent(options: {
  currentValue: string;
  pastedText: string;
  selectionStart: number;
  selectionEnd: number;
}): ClipboardEvent<HTMLInputElement> {
  const { currentValue, pastedText, selectionStart, selectionEnd } = options;
  return {
    preventDefault: jest.fn(),
    clipboardData: {
      getData: (_format: string) => pastedText,
    },
    currentTarget: {
      value: currentValue,
      selectionStart,
      selectionEnd,
    },
  } as unknown as ClipboardEvent<HTMLInputElement>;
}

describe("useAutosuggest", () => {
  let fetchSpy: jest.Mock;
  let originalFetch: typeof fetch | undefined;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    fetchSpy = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ suggestions: [] }),
    } as Response);
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
  });

  afterEach(() => {
    fetchSpy.mockReset();
    if (originalFetch !== undefined) {
      globalThis.fetch = originalFetch;
    } else {
      delete (globalThis as { fetch?: typeof fetch }).fetch;
    }
  });

  it("initial state: starts with empty input, no suggestions, and no selection", () => {
    // Arrange & Act
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));

    // Assert
    expect(result.current.input).toBe("");
    expect(result.current.suggestions).toEqual([]);
    expect(result.current.selectedWords).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.prefix).toBe(DEFAULT_PREFIX);
  });

  it("onInputChange: does not call fetch when the input does not contain a what3words fragment", () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));

    // Act
    act(() => {
      result.current.onInputChange(createChangeEvent("hello world"));
    });

    // Assert
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.current.suggestions).toEqual([]);
  });

  it("onInputChange: requests autosuggest when the input contains a valid fragment", async () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));
    const fragment = "filled.count.lamp";

    // Act
    act(() => {
      result.current.onInputChange(createChangeEvent(fragment));
    });

    // Assert
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

  });

  it("onInputChange: stores suggestions and clears error when the API returns suggestions", async () => {
    // Arrange
    const suggestion: AutosuggestSuggestion = {
      country: "GB",
      nearestPlace: "London",
      words: "filled.count.lamp",
      language: "en",
      distanceToFocusKm: 0,
      rank: 1,
    };
    fetchSpy.mockResolvedValue({
      ok: true,
      json: async () => ({ suggestions: [suggestion] }),
    } as Response);
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));

    // Act
    act(() => {
      result.current.onInputChange(createChangeEvent("filled.count.lamp"));
    });

    // Assert
    await waitFor(() => {
      expect(result.current.suggestions).toHaveLength(1);
    });
    expect(result.current.suggestions[0]).toEqual(suggestion);
    expect(result.current.error).toBeNull();
  });

  it("onInputChange: surfaces a fetch error message when the response is not ok", async () => {
    // Arrange
    fetchSpy.mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);
    const onError = jest.fn();
    const { result } = renderHook(() =>
      useAutosuggest({ apiKey: API_KEY, onError }),
    );

    // Act
    act(() => {
      result.current.onInputChange(createChangeEvent("filled.count.lamp"));
    });

    // Assert
    await waitFor(() => {
      expect(result.current.error).toBe(AUTOSUGGEST_ERROR_MESSAGES.FETCH_FAILED);
    });
    expect(onError).toHaveBeenCalledWith(AUTOSUGGEST_ERROR_MESSAGES.FETCH_FAILED);
  });

  it("onSelectSuggestion: calls onSelect and locks the input when a suggestion is chosen", () => {
    // Arrange
    const onSelect = jest.fn();
    const { result } = renderHook(() =>
      useAutosuggest({ apiKey: API_KEY, onSelect }),
    );
    const item: AutosuggestSuggestion = {
      country: "GB",
      nearestPlace: "London",
      words: "filled.count.lamp",
      language: "en",
      distanceToFocusKm: 0,
      rank: 1,
    };

    // Act
    act(() => {
      result.current.onSelectSuggestion(item);
    });

    // Assert
    expect(result.current.selectedWords).toBe(item.words);
    expect(result.current.input).toBe(`${DEFAULT_PREFIX}${item.words}`);
    expect(result.current.suggestions).toEqual([]);
    expect(onSelect).toHaveBeenCalledWith(item.words);
  });

  it("onFocus: sets the input to the prefix when nothing is selected yet", () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));

    // Act
    act(() => {
      result.current.onFocus();
    });

    // Assert
    expect(result.current.input).toBe(DEFAULT_PREFIX);
  });

  it("onFocus: does not overwrite the input when a suggestion is already selected", () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));
    const item: AutosuggestSuggestion = {
      country: "GB",
      nearestPlace: "London",
      words: "filled.count.lamp",
      language: "en",
      distanceToFocusKm: 0,
      rank: 1,
    };
    act(() => {
      result.current.onSelectSuggestion(item);
    });

    // Act
    act(() => {
      result.current.onFocus();
    });

    // Assert
    expect(result.current.input).toBe(`${DEFAULT_PREFIX}${item.words}`);
  });

  it("onBlur: clears the field and shows an invalid-address error when the input was edited", () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));

    // Act
    act(() => {
      result.current.onInputChange(createChangeEvent("x"));
    });
    act(() => {
      result.current.onBlur();
    });

    // Assert
    expect(result.current.input).toBe("");
    expect(result.current.suggestions).toEqual([]);
    expect(result.current.selectedWords).toBeNull();
    expect(result.current.error).toBe(AUTOSUGGEST_ERROR_MESSAGES.INVALID_ADDRESS);
  });

  it("onPaste: inserts a prefixed paste when the field is empty", () => {
    // Arrange
    const { result } = renderHook(() => useAutosuggest({ apiKey: API_KEY }));
    const pasted = "filled.count.lamp";
    const event = createPasteEvent({
      currentValue: "",
      pastedText: pasted,
      selectionStart: 0,
      selectionEnd: 0,
    });

    // Act
    act(() => {
      result.current.onPaste(event);
    });

    // Assert
    expect(result.current.input).toBe(`${DEFAULT_PREFIX}${pasted}`);
  });
});
