export const prices = [
  { label: "כרטיס בודד", size: 1, price: 3 },
  { label: "מארז של 3 כרטיסים", size: 3, price: 7 },
  { label: "מארז של 5 כרטיסים", size: 5, price: 11 },
];
export const available = 64 - 14 - 16 - 12;

export function checkBasket(needed: number, quantities: number[]) {
  const tickets = prices.reduce((sum, item, i) => sum + item.size * quantities[i], 0);
  const cost = prices.reduce((sum, item, i) => sum + item.price * quantities[i], 0);
  const remaining = available - cost;
  return { tickets, cost, remaining, enough: tickets >= needed, affordable: remaining >= 0 };
}
