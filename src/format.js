export const money = (n) => `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString()}`;
