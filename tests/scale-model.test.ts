import { expect, it } from "vitest";
import { scaleModel, scaleShape } from "../src/lib/learning/scale-model";

it.each([
  ["cube-edge-doubling", "cube", [8, 64, 216, 512]],
  ["cylinder-label-lateral-area", "label", [32, 128, 288, 512]],
  ["ring-area-annulus", "ring", [5, 20, 45, 80]],
  ["distance-two-points-pythagoras", "distance", [5, 10, 15, 20]],
] as const)("computes all four scales for %s", (slug, shape, expected) => {
  expect(scaleShape(slug)).toBe(shape);
  expect([1,2,3,4].map(k => scaleModel(shape,k).value)).toEqual(expected);
});

it("skips unrelated lessons and inherited keys", () => {
  expect(scaleShape("circle-area-radius")).toBeNull();
  expect(scaleShape("constructor")).toBeNull();
});
