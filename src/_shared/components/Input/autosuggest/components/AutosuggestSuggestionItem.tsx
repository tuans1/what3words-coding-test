import type { AutosuggestSuggestion } from "@what3words/api";
import type { ButtonHTMLAttributes } from "react";

export function AutosuggestSuggestionItem({
  item,
  className,
  onMouseDown,
  onClickSuggestion,
  ...rest
}: Readonly<
  {
    item: AutosuggestSuggestion;
    onClickSuggestion: (item: AutosuggestSuggestion) => void;
  } & ButtonHTMLAttributes<HTMLButtonElement>
>) {
  const handleClick = () => {
    onClickSuggestion?.(item);
  };

  return (
    <button
      type="button"
      {...rest}
      data-testid="autosuggest-item"
      className={["autosuggest__item", className].filter(Boolean).join(" ")}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown?.(e);
      }}
      onClick={handleClick}
    >
      <div className="autosuggest__address">
        <svg
          viewBox="0 0 32 32"
          className="what3words-logo"
          data-testid="what3words-symbol"
          aria-hidden
          focusable="false"
          style={{ color: "rgb(225, 31, 38)", width: "17px", height: "17px" }}
        >
          <path
            fill="currentColor"
            d="M10.7,4h2L4,28H2L10.7,4z M19.7,4h2L13,28h-2L19.7,4z M28.7,4h2L22,28h-2L28.7,4z"
          />
        </svg>
        <div className="autosuggest__words">{item.words}</div>
      </div>
      <div className="autosuggest__nearest-place">
        <div className="autosuggest__nearest-place-text">
          near {item.nearestPlace}
        </div>
      </div>
    </button>
  );
}

