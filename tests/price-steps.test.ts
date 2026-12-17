import { it, expect } from "vitest";
import { priceMissions, priceSteps } from "../src/lib/learning/price-steps";

it("checks every discount in agorot by subtracting savings, with exactly one solution per target", () => {
  for (const increase of [true, false]) {
    const answers = priceMissions(increase).map(task => {
      const solutions: number[] = [];
      expect(priceSteps(task, increase).end).not.toBe(task.goal);
      for (let second = 0; second <= 60; second += 5) {
        const start = task.price * 100;
        const middle = start + (increase ? 1 : -1) * task.price * task.first;
        const reduction = middle / 100 * second;
        const end = middle - reduction;
        expect(priceSteps({...task, second}, increase)).toEqual({start, middle, reduction, end});
        if (!increase) expect(priceSteps({price:task.price, first:second, second:task.first}, false).end).toBe(end);
        if (end === task.goal) solutions.push(second);
      }
      return solutions;
    });
    expect(answers).toEqual(increase ? [[20],[25],[30]] : [[25],[10],[40]]);
  }
});
