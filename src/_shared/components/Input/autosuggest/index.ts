import "./style.scss";

import { AutosuggestRoot } from "./components/AutosuggestRoot";
import { AutosuggestInputWrapper } from "./components/AutosuggestInputWrapper";
import { AutosuggestLoading } from "./components/AutosuggestLoading";
import { AutosuggestSelected } from "./components/AutosuggestSelected";
import { AutosuggestErrorMessage } from "./components/AutosuggestErrorMessage";
import { AutosuggestSuggestionList } from "./components/AutosuggestSuggestionList";
import { AutosuggestSuggestionItem } from "./components/AutosuggestSuggestionItem";
import { AutosuggestInput } from "./components/AutosuggestInput";

const Autosuggest = Object.assign(AutosuggestRoot, {
  InputWrapper: AutosuggestInputWrapper,
  Input: AutosuggestInput,
  Loading: AutosuggestLoading,
  Selected: AutosuggestSelected,
  ErrorMessage: AutosuggestErrorMessage,
  SuggestionList: AutosuggestSuggestionList,
  SuggestionItem: AutosuggestSuggestionItem,
});

export { Autosuggest };
export default Autosuggest;

export type {
  UseAutosuggestOptions,
  UseAutosuggestReturn,
} from "./autosuggest.types";

export { useAutosuggest } from "./useAutosuggest";
