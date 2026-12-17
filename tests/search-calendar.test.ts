import { expect, it } from "vitest";
import { gscWindows, searchCalendar } from "../src/lib/gsc/calendar";

it("keeps all 28 dates across spring and fall clock changes, with measured zero distinct from missing", () => {
  for (const at of ["2026-03-21", "2026-11-20"]) {
    const { current, previous } = gscWindows(Date.parse(at));
    const row = {clicks:0, impressions:0, ctr:0, position:0, date:current.start};
    const days = searchCalendar(current,[row,{...row,date:previous.end}]);
    expect(days).toHaveLength(28);
    expect(days[0].reading).toEqual(row);
    expect(days.at(-1)).toEqual({date:current.end,reading:null});
    expect(days.filter(d=>!d.reading)).toHaveLength(27);
    expect(searchCalendar(current,[row,row])[0].reading).toBeNull();
    expect(searchCalendar(current,[{...row,clicks:-1}])[0].reading).toBeNull();
  }
});
