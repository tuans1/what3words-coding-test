export function AutosuggestInputWrapper({
  ...props
}: Readonly<React.HTMLAttributes<HTMLDivElement>>) {
  return (
    <div className="autosuggest__input-wrapper" {...props}>
      {props.children}
    </div>
  );
}
