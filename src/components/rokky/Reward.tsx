import { useEffect, useState } from "react";
import { Egg, Star } from "lucide-react";
import type { Pet, Rarity } from "@/lib/collection";
import { PET_SPRITES } from "./sprites";
import { playChime, playCrack } from "./chime";

export type RewardT = { title: string; hatching: string; hatched: string; bonus: string; ok: string; rarity: Record<Rarity, string> };

export function Reward({ pet, bonus, victoryUrl, t, onClose, onHatch }: { pet: Pet | null; bonus: number; victoryUrl: string; t: RewardT; onClose: () => void; onHatch: () => void }) {
  const [hatched, setHatched] = useState(false);
  useEffect(() => {
    playChime();
    const id = setTimeout(() => { playCrack(); setHatched(true); onHatch(); }, 1800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background/85 p-3">
      <div role="dialog" aria-label={t.title} className="pixel-box w-full max-w-md bg-card p-5 text-center">
        <h2 className="font-display text-base text-primary sm:text-lg">{t.title}</h2>
        <div className="relative mx-auto my-4 grid h-56 place-items-center">
          {[[10, 20], [85, 15], [20, 80], [80, 75], [50, 5]].map(([x, y], i) => (
            <Star key={i} className="animate-twinkle absolute size-4 fill-secondary text-secondary" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.3}s` }} />
          ))}
          {!hatched ? (
            <Egg data-testid="reward-egg" className="animate-egg size-32 fill-secondary text-border" strokeWidth={1.5} />
          ) : pet ? (
            <img src={PET_SPRITES[pet.id]} alt={pet.name} className="animate-pop h-52 w-52 object-contain" />
          ) : (
            <div className="animate-pop flex gap-2">{Array.from({ length: bonus }, (_, i) => <Star key={i} className="size-12 fill-secondary text-border" />)}</div>
          )}
        </div>
        <p className="font-pixel text-lg" aria-live="polite">
          {!hatched ? t.hatching : pet ? `${t.hatched} ${pet.name} · ${t.rarity[pet.rarity]}` : t.bonus}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <img src={victoryUrl} alt="Rokky" className="animate-rokky size-20 object-contain" />
          <button onClick={onClose} disabled={!hatched} className="pixel-btn bg-primary px-6 py-3 font-pixel text-primary-foreground disabled:opacity-50">{t.ok}</button>
        </div>
      </div>
    </div>
  );
}
