import type { HTMLAttributes } from "react";

export function AutosuggestErrorMessage({
  className,
  children,
  ...rest
}: Readonly<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div
      role="alert"
      className={["autosuggest__error-wrapper", className].filter(Boolean).join(" ")}
      {...rest}
    >
      <div className="autosuggest__message">{children}</div>
    </div>
  );
}
