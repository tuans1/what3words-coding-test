import React from "react";

type UseDebounceOptions<TArgs extends unknown[]> = {
  delayInMilliseconds?: number;
  func: (...arg: TArgs) => void;
};

export const useDebounce = <TArgs extends unknown[]>({
  delayInMilliseconds = 500,
  func
}: UseDebounceOptions<TArgs>) => {
  const debounceTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedFunc = React.useCallback(
    (...args: TArgs) => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = null;
      }
      debounceTimer.current = setTimeout(
        () => func(...args),
        delayInMilliseconds
      );
    },
    [delayInMilliseconds, func]
  );

  const clearDebounceTimer = () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  };

  return { debouncedFunc, clearDebounceTimer };
};