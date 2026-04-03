import { type ReactNode } from "react";

export function AutosuggestSuggestionList({
  children,
}: Readonly<{ children?: ReactNode }>) {
  return (
    <div className="w-full min-w-[400px]">
      <div className="autosuggest__items" data-testid="autosuggest-list">
        {children}
      </div>
    </div>
  );
}

