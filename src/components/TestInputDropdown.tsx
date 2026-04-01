import "../App.css";
import { useRef, useState } from "react";
import type { SuggestionsPayload } from "@what3words/javascript-components";
import { useDebounce } from "../hooks/useDebounce";
import checkmark from "../assets/checkmark.svg";
import { AutosuggestClient } from "@what3words/api";

type AutosuggestItem = SuggestionsPayload["suggestions"][number];
const DEBOUNCE_MS = 400;
const client = AutosuggestClient.init(import.meta.env.VITE_W3W_API_KEY);

export default function TestInputDropdown() {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<AutosuggestItem[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isInputDirty = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const { debouncedFunc: fetchSuggestions } = useDebounce({
    delayInMilliseconds: DEBOUNCE_MS,
    func: (value: string) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;

      console.log("fetching suggestions");
      const run = async () => {
        try {
          setLoading(true);
          const res = await fetch(
            `https://api.what3words.com/v3/autosuggest?input=${encodeURIComponent(value)}&key=${import.meta.env.VITE_W3W_API_KEY}`,
            { signal: controller.signal },
          );
          if (!res.ok) throw new Error(`Autosuggest failed: ${res.status}`);

          const data: SuggestionsPayload = await res.json();
          setSuggestions(data.suggestions ?? []);
          if (data.suggestions.length > 0) {
            setError(null);
          }
        } catch (err) {
          console.error(err);
          setError("Something went wrong. Please try again.");
          setSuggestions([]);
        } finally {
          setLoading(false);
        }
      };

      void run();
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    isInputDirty.current = true;
    setInput(e.target.value);
    fetchSuggestions(e.target.value);
  };

  const handleFocus = () => {
    if (!selectedSuggestion) setInput("///");
  };

  const handleSetSelectedSuggestion = (item: AutosuggestItem) => {
    isInputDirty.current = false;
    setSelectedSuggestion(item.words);
    setInput(`///${item.words}`);
    setSuggestions([]);
  };

  const handleBlur = async () => {
    if (isInputDirty.current || !selectedSuggestion) {
      abortControllerRef.current?.abort();
      setInput("");
      setSuggestions([]);
      setSelectedSuggestion(null);
      setError("No valid what3words address found");
    }
  };

  return (
    <div className="w-full p-4 overflow-auto what3words-autosuggest">
      <label htmlFor="w3w">what3words address (optional):</label>
      <div className="what3words-autosuggest-input-wrapper">
        <input
          className="input-field w-full min-w-[400px]"
          id="w3w"
          type="text"
          placeholder="e.g. ///lock.spout.radar"
          value={input}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {loading && (
          <div className="grid place-items-center rounded-lg what3words-autosuggest-status">
            <svg
              className="text-gray-300 animate-spin"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
            >
              <path
                d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              ></path>
              <path
                d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-900"
              ></path>
            </svg>
          </div>
        )}
        {!loading && selectedSuggestion && (
          <img
            src={checkmark}
            alt="selected"
            width={20}
            height={20}
            className="what3words-autosuggest-status"
          />
        )}
      </div>
      {error && (
        <div className="what3words-autosuggest-error-wrapper">
          <div className="what3words-autosuggest-message">{error}</div>
        </div>
      )}
      {/* class wrapper */}
      <div className="w-full min-w-[400px]">
        {suggestions.length > 0 && (
          <div className="what3words-autosuggest-items">
            {suggestions.map((item) => (
              <button
                key={item.words}
                type="button"
                className="what3words-autosuggest-item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSetSelectedSuggestion(item)}
              >
                <div className="what3words-autosuggest-address">
                  <svg
                    viewBox="0 0 32 32"
                    className="what3words-logo"
                    data-testid="what3words-symbol"
                    style={{
                      color: "rgb(225, 31, 38)",
                      width: "17px",
                      height: "17px",
                    }}
                  >
                    <path
                      fill="currentColor"
                      d="M10.7,4h2L4,28H2L10.7,4z M19.7,4h2L13,28h-2L19.7,4z M28.7,4h2L22,28h-2L28.7,4z"
                    ></path>
                  </svg>
                  <div className="what3words-autosuggest-words">
                    {item.words}
                  </div>
                </div>
                <div className="what3words-autosuggest-nearest-place">
                  <div className="what3words-autosuggest-nearest-place-text">
                    near {item.nearestPlace}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

