// Keep both years together and in chronological order inside RTL headings and links.
export function CalendarText({ children }: { children: string }) {
  return <>{children.split(/(\d{4}–\d{4})/).map((part, index) =>
    index % 2 ? <bdi dir="ltr" style={{ whiteSpace: "nowrap" }} key={index}>{part}</bdi> : part
  )}</>;
}
