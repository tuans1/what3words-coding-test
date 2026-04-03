import checkmark from "../../../../../assets/checkmark.svg";

export function AutosuggestSelected({
  ...props
}: Readonly<React.ImgHTMLAttributes<HTMLImageElement>>) {
  return (
    <img
      src={props.src || checkmark}
      alt={props.alt || "words selected"}
      width={props.width || 20}
      height={props.height || 20}
      className={["autosuggest__status", props.className].join(" ")}
      {...props}
    />
  );
}

