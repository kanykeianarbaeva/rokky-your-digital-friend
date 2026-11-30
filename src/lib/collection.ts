export type Rarity = "common" | "rare" | "legendary";
export type Pet = { id: string; name: string; rarity: Rarity };
export const PETS: Pet[] = [
  { id: "rokky", name: "Rokky", rarity: "common" },
  { id: "mochi", name: "Mochi", rarity: "common" },
  { id: "pip", name: "Pip", rarity: "common" },
  { id: "luna", name: "Luna", rarity: "rare" },
  { id: "bubbles", name: "Bubbles", rarity: "rare" },
  { id: "sunny", name: "Sunny", rarity: "rare" },
  { id: "nova", name: "Nova", rarity: "legendary" },
  { id: "blaze", name: "Blaze", rarity: "legendary" },
  { id: "aurora", name: "Aurora", rarity: "legendary" },
];
export const STARTER = "rokky";
export const BONUS_STARS = 3;
const WEIGHT: Record<Rarity, number> = { common: 6, rare: 3, legendary: 1 };

/** Picks a locked pet weighted by rarity; null when everything is unlocked (give bonus stars). */
export function pickReward(unlocked: string[], rand: number = Math.random()): Pet | null {
  const locked = PETS.filter((p) => !unlocked.includes(p.id));
  if (locked.length === 0) return null;
  const total = locked.reduce((s, p) => s + WEIGHT[p.rarity], 0);
  let r = rand * total;
  for (const p of locked) { r -= WEIGHT[p.rarity]; if (r < 0) return p; }
  return locked[locked.length - 1] ?? null;
}
