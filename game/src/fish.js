// The lagoon's fish: original species, rarity tiers, prices and fight.
export const SPECIES = [
  { name: "Moss Minnow",     tier: 0, weight: [0.1, 0.4],  price: 4,   fight: 0.25, body: "#7fae7a", fin: "#4d7a52", belly: "#dce8c8" },
  { name: "Amber Perch",     tier: 0, weight: [0.3, 0.9],  price: 9,   fight: 0.4,  body: "#d9a441", fin: "#a8742a", belly: "#f4e3b2" },
  { name: "Reed Pike",       tier: 1, weight: [0.8, 2.2],  price: 22,  fight: 0.6,  body: "#4e7d5a", fin: "#2e5238", belly: "#cfdcb4" },
  { name: "Velvet Catfish",  tier: 1, weight: [1.2, 3.4],  price: 34,  fight: 0.7,  body: "#5a5f8a", fin: "#383c5e", belly: "#c9cbe0" },
  { name: "Gilded Koi",      tier: 2, weight: [1.5, 4.0],  price: 85,  fight: 0.85, body: "#e8b93c", fin: "#c47f1e", belly: "#fff3cf" },
  { name: "Emerald Sturgeon",tier: 2, weight: [3.0, 7.5],  price: 140, fight: 1.0,  body: "#1f6f54", fin: "#0f4634", belly: "#bfe3cf" },
  { name: "Moonlit Arowana", tier: 3, weight: [2.0, 5.0],  price: 260, fight: 1.15, body: "#cfd8e8", fin: "#8fa3c4", belly: "#ffffff" },
  { name: "Old King Salmon", tier: 3, weight: [5.0, 11.0], price: 420, fight: 1.35, body: "#b8543e", fin: "#7e3423", belly: "#f2d5b8" },
];

export const TIER_NAMES = ["Common", "Fine", "Rare", "Legendary"];
export const TIER_COLORS = ["#cfe3c0", "#8fd0a8", "#f2c94c", "#ffe9a8"];

// baitLevel 0..3 shifts the odds toward rarer tiers; depth favors heavy fish.
export function rollCatch(rng, baitLevel, depth01) {
  const luck = baitLevel * 0.09 + depth01 * 0.05;
  const weights = SPECIES.map((s) => {
    const base = [34, 28, 15, 11, 6, 3.4, 1.6, 1.0][SPECIES.indexOf(s)];
    return base * (1 + luck * s.tier * 2.2);
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  let species = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = SPECIES[i]; break; }
  }
  const [lo, hi] = species.weight;
  const kg = lo + Math.pow(rng(), 1.4) * (hi - lo);
  const trophy = kg > lo + (hi - lo) * 0.85;
  const value = Math.round(species.price * (0.7 + (kg - lo) / (hi - lo)) * (trophy ? 1.6 : 1));
  const points = Math.round(value * 2 + kg * 10 + species.tier * 25);
  return { species, kg, value, points, trophy };
}
