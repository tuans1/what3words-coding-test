import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type AutosuggestRootProps = Readonly<
  HTMLAttributes<HTMLDivElement> & { children?: ReactNode }
>;

export const AutosuggestRoot = forwardRef<HTMLDivElement, AutosuggestRootProps>(
  function AutosuggestRoot({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={["autosuggest", className].filter(Boolean).join(" ")}
        {...props}
      >
        {children}
      </div>
    );
  },
);
