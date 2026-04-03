import type { AutosuggestResponse } from "@what3words/api";

/** GET /v3/autosuggest — append `?input=…&key=…` (encode values when building the request). */
export const fetchWhat3wordsAutosuggest = async ({ input, options, apiKey }: { input: string, options: RequestInit, apiKey: string }): Promise<AutosuggestResponse> => {
  const res = await fetch(
    `https://api.what3words.com/v3/autosuggest?input=${encodeURIComponent(input)}&key=${encodeURIComponent(apiKey)}`,
    options,
  );
  if (!res.ok) throw new Error(`Autosuggest failed: ${res.status}`);
  return res.json();
};
