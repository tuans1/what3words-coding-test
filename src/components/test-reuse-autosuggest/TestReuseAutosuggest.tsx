import { useCallback } from "react";
import { AutosuggestField } from "../w3w-autosuggest";

function DemoBasic() {
  const onSelect = useCallback((word: string) => {
    console.log("Selected:", word);
  }, []);
  const onError = useCallback((error: string) => {
    console.log("Error:", error);
  }, []);

  return (
    <AutosuggestField
      id="w3w-autosuggest"
      label="what3words address (optional)"
      onSelect={onSelect}
      onError={onError}
    />
  );
}

export default function TestReuseAutosuggest() {
  return (
    <div className="flex flex-col gap-8">
      <DemoBasic />
    </div>
  );
}

