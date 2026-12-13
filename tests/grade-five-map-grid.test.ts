import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

type Point = [number, number];
type Task = { prompt: string; answer: string; why: string };
type Sheet = { slug: string; band: string; topic: string; subjects: string[]; stages: { level: string; prompt: string }[] };
const read = (name: string) =>
  JSON.parse(readFileSync("src/lib/learning/worksheet-" + name + ".json", "utf8"));
const sheets: Sheet[] = read("index");
const tasks: Record<string, Task[]> = read("answers");
const names = [
  "harbour-beacons", "orchard-fence", "lake-fold", "park-inset", "river-crossing",
  "picnic-plots", "bike-meeting", "festival-shift", "trail-scale", "market-detour",
].map(name => "grid-" + name);
const points = (i: number): Point[] =>
  worksheetTable(names[i])!.rows.map(([, x, y]) => [Number(x), Number(y)]);
const distance = ([x, y]: Point, [a, b]: Point) => Math.abs(x - a) + Math.abs(y - b);
const move = ([x, y]: Point, dx: number, dy: number): Point => [x + dx, y + dy];
const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);
function check(i: number, results: number[][]) {
  expect(tasks[names[i]].map(t => t.answer.match(/\d+/g)?.map(Number)), names[i]).toEqual(results);
}

it("keeps each printed map inside its own grid and matches the four task levels", () => {
  const prompts = new Set<string>();
  names.forEach((slug, i) => {
    const matches = sheets.filter(w => w.slug === slug);
    expect(matches).toHaveLength(1);
    const sheet = matches[0];
    expect(sheet).toMatchObject({ band: "ה", subjects: ["גאוגרפיה ומתמטיקה"], topic: "folded-map-grid-reference" });
    expect(findTeachingSource(slug)?.lesson).toBe(sheet.topic);
    expect(sheet.stages.map(s => s.level)).toEqual(["בסיס", "ביניים", "יישום", "העמקה"]);
    expect(tasks[slug].map(t => t.prompt)).toEqual(sheet.stages.map(s => s.prompt));
    tasks[slug].forEach(t => {
      prompts.add(t.prompt);
      expect(t.why.length).toBeGreaterThan(25);
    });
    const table = worksheetTable(slug)!;
    expect(table.headers).toEqual(["מקום", "קו אנכי", "קו אופקי"]);
    expect(points(i)).toHaveLength(3);
    for (const n of points(i).flat()) expect(range(table.mapGrid!)).toContain(n);
  });
  expect(prompts.size).toBe(40);
});

it("checks distances, area, transformations and every river crossing against the printed coordinates", () => {
  const [dock, buoy, light] = points(0);
  const trip = (p: Point) => 100 * (distance(dock, p) + distance(p, light));
  expect(trip(buoy)).toBe(distance(dock, light) * 100);
  check(0, [[buoy[0]-dock[0], dock[1]-buoy[1]], [100*distance(buoy, light)],
    [trip(buoy)], [trip([7, buoy[1]])-trip(buoy)]]);
  const [well, shed, tap] = points(1);
  const width = distance(well, shed), height = distance(well, tap);
  const trees = (w: number) => w * height;
  const fence = (w: number) => (w + height) * 2 * 2 - 4;
  check(1, [[shed[0], tap[1]], [trees(width)], [fence(width)],
    [trees(width+1)-trees(width), fence(width+1)-fence(width)]]);
  const [tent, jetty, rock] = points(2);
  const mirror = ([x, y]: Point): Point => [8-x, y];
  expect(mirror(jetty)).toEqual(jetty);
  expect(mirror(tent)[1]).toBe(rock[1]);
  check(2, [[4-tent[0], rock[0]-4], mirror(tent), [mirror(tent)[0]-rock[0]],
    [points(2).filter(p => !distance(mirror(p), p)).length]]);
  const [origin, kiosk, fountain] = points(3);
  const local = (p: Point, o = origin) => move(p, -o[0], -o[1]);
  check(3, [local(kiosk), local(fountain), move(origin, 1, 3), local(fountain, move(origin,-1,0))]);
  const [school, bridge, museum] = points(4);
  const via = (y: number) => distance(school, [4,y]) + distance([4,y], museum);
  check(4, [[bridge[0]-school[0], bridge[1]-school[1]], [via(bridge[1])],
    [via(bridge[1])-via(2)], range(8).filter(y => via(y) === 7)]);
});

it("enumerates touching corners, meeting times, shifts and the trail scale", () => {
  const plots = points(5);
  const corners = ([x,y]: Point) => [[x,y],[x+1,y],[x,y+1],[x+1,y+1]].map(p => p.join(","));
  const common = (ps: Point[]) => corners(ps[0]).filter(c => ps.every(p => corners(p).includes(c)));
  const perimeter = (ps: Point[]) => ps.reduce((sum,p) =>
    sum + 4 - ps.filter(a => distance(a,p) === 1).length, 0);
  const fourth: Point = [plots[0][0],plots[2][1]];
  check(5, [move(plots[0],1,1), [1,2].map(i => common([plots[0],plots[i]]).length-1),
    [...common(plots)[0].split(",").map(Number),common(plots).length],
    [...fourth,perimeter([...plots,fourth])-perimeter(plots)]]);
  const [west, bench, east] = points(6);
  const meet = (delay: number) => range(9).find(t => west[0]+t === east[0]-Math.max(0,t-delay))!;
  check(6, [[distance(west,east)],[meet(0),west[0]+meet(0)],
    [distance(east,bench)-distance(west,bench)],[west[0]+meet(2),meet(2)]]);
  const fair = points(7), shifted = fair.map(p => move(p,3,-2));
  expect(shifted.filter(p => p.includes(8))).toEqual([shifted[2]]);
  check(7, [shifted[0], [...shifted[1],...shifted[2]],
    [distance(fair[0],fair[2]),distance(shifted[0],shifted[2])], [Math.min(...fair.map(p => p[1]))]]);
  const [gate, view, spring] = points(8);
  const length = distance(gate,view), scale = 200/length, segment = scale*distance(view,spring);
  check(8, [[length,scale],[segment],[2*(200+segment)],[200/8,segment/(200/8)]]);
});

it("walks the road network to count all shortest paths around the closed junction", () => {
  const [station, blocked, market] = points(9);
  let layer = [station], steps = 0;
  while (steps < 9 && layer.every(p => distance(p,market))) {
    layer = layer.flatMap(p => [move(p,1,0),move(p,0,1),move(p,0,-1)])
      .filter(p => distance(p,blocked) && p.every(v => v >= 0 && v <= 8));
    steps++;
  }
  const stop = move(station,5,-1);
  check(9, [[distance(station,market),distance(station,blocked)], [...stop,distance(stop,market)],
    [steps], [layer.filter(p => !distance(p,market)).length]]);
});
