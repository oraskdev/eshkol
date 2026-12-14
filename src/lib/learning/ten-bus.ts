// One passenger group per trip. Include every non-trivial split of ten,
// vary the correct button position, and keep every distractor countable.
export const trips = [
  { aboard: 5, groups: [4, 5, 6] },
  { aboard: 8, groups: [2, 3, 1] },
  { aboard: 6, groups: [6, 3, 4] },
  { aboard: 9, groups: [2, 1, 3] },
  { aboard: 4, groups: [5, 4, 6] },
  { aboard: 7, groups: [3, 5, 2] },
  { aboard: 3, groups: [6, 7, 9] },
  { aboard: 1, groups: [9, 8, 7] },
  { aboard: 2, groups: [7, 9, 8] },
] as const;

export function tenBus(index: number, choice: number) {
  const { aboard, groups } = trips[index];
  const total = aboard + choice;
  const exact = total === 10;
  const won = exact && index === trips.length - 1;
  const title = "נְסִיעָה " + (index + 1) + " מִתּוֹךְ " + trips.length;
  const prompt = "מְקוֹמוֹת תְּפוּסִים: " + aboard + ". כַּמָּה עוֹד יִכָּנְסוּ בְּדִיּוּק?";
  const result = total < 10
    ? (total === 9 ? "נִשְׁאַר מָקוֹם אֶחָד." : "נִשְׁאֲרוּ " + (10 - total) + " מְקוֹמוֹת.")
    : (total === 11 ? "חָסֵר מָקוֹם אֶחָד." : "חֲסֵרִים " + (total - 10) + " מְקוֹמוֹת.");
  const equation = "\u2066" + aboard + " + " + choice + " = " + total + "\u2069";
  const message = exact ? "הָאוֹטוֹבּוּס מָלֵא בְּדִיּוּק!" :
    result + (total < 10 ? " נַסּוּ קְבוּצָה גְּדוֹלָה יוֹתֵר." : " נַסּוּ קְבוּצָה קְטַנָּה יוֹתֵר.");
  return {
    view: title + "\n" + (choice ? equation + "\n" + message : prompt),
    won,
    turns: won ? [] : exact
      ? [{ label: "לַנְּסִיעָה הַבָּאָה", next: [index + 1, 0] }]
      : groups.map(n => ({ label: String(n), next: [index, choice === n ? 0 : n] })),
  };
}
