import {
  Autosuggest,
  useAutosuggest,
} from "../../_shared/components/Input/autosuggest";
import { AutosuggestRoot } from "../../_shared/components/Input/autosuggest/components/AutosuggestRoot";
import W3wAutosuggestInputState from "./W3wAutosuggestInputState";
import type { AutosuggestSuggestion } from "@what3words/api";

export type AutosuggestFieldProps = {
  apiKey?: string;
  prefix?: string;
  debounceMs?: number;
  id?: string;
  label?: string;
  placeholder?: string;
  onSelect?: (words: string) => void;
  onError?: (error: string) => void;
};

/**
 * App-level field: wires `useAutosuggest` to shared compound `Autosuggest` UI.
 */
export function AutosuggestField({
  apiKey,
  prefix,
  debounceMs,
  id = "w3w",
  label,
  placeholder,
  onSelect,
  onError,
}: Readonly<AutosuggestFieldProps>) {
  const autosuggest = useAutosuggest({
    apiKey: apiKey ?? import.meta.env.VITE_W3W_API_KEY,
    prefix,
    debounceMs,
    onSelect,
    onError,
  });

  const handleSuggestionClick = (item: AutosuggestSuggestion) => {
    autosuggest.onSelectSuggestion(item);
  };

  return (
    <AutosuggestRoot>
      <label htmlFor={id}>{label ?? "Autosuggest"}</label>

      <Autosuggest.InputWrapper>
        <Autosuggest.Input
          id={id}
          name={id}
          value={autosuggest.input}
          onChange={autosuggest.onInputChange}
          onPaste={autosuggest.onPaste}
          onFocus={autosuggest.onFocus}
          onBlur={autosuggest.onBlur}
          placeholder={
            placeholder ?? `e.g. ${autosuggest.prefix}lock.spout.radar`
          }
        />
        <W3wAutosuggestInputState
          isLoading={autosuggest.isLoading}
          isSelected={!!autosuggest.selectedWords}
        />
      </Autosuggest.InputWrapper>

      {autosuggest.error ? (
        <Autosuggest.ErrorMessage>{autosuggest.error}</Autosuggest.ErrorMessage>
      ) : null}

      <Autosuggest.SuggestionList>
        {autosuggest.suggestions.map((suggestion) => (
          <Autosuggest.SuggestionItem
            key={suggestion.words}
            item={suggestion}
            onClickSuggestion={handleSuggestionClick}
          />
        ))}
      </Autosuggest.SuggestionList>
    </AutosuggestRoot>
  );
}
