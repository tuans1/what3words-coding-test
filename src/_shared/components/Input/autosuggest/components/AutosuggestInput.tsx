export function AutosuggestInput({
  ...props
}: Readonly<React.InputHTMLAttributes<HTMLInputElement>>) {
  return (
    <input
      className={[
        "autosuggest__input w-full min-w-[400px]",
        props.className,
      ].join(" ")}
      id={props.id}
      type="text"
      placeholder={props.placeholder}
      value={props.value}
      onChange={props.onChange}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      {...props}
    />
  );
}
