import { useEffect, useState } from "react";
import { Egg, Star } from "lucide-react";
import type { Pet, Rarity } from "@/lib/collection";
import { PET_SPRITES } from "./sprites";
import { playChime, playCrack } from "./chime";
import { useDialogA11y } from "./useDialogA11y";

export type RewardT = { title: string; hatching: string; hatched: string; bonus: string; ok: string; rarity: Record<Rarity, string> };

export function Reward({ pet, bonus, victoryUrl, t, onClose, onHatch }: { pet: Pet | null; bonus: number; victoryUrl: string; t: RewardT; onClose: () => void; onHatch: () => void }) {
  const [hatched, setHatched] = useState(false);
  const dialogRef = useDialogA11y(hatched ? onClose : undefined);
  useEffect(() => {
    playChime();
    const id = setTimeout(() => { playCrack(); setHatched(true); onHatch(); }, 1800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background/85 p-3 sm:p-6">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t.title} tabIndex={-1} className="pixel-box max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto bg-card p-4 text-center sm:p-5">
        <h2 className="font-pixel text-xl leading-relaxed text-primary sm:text-2xl">{t.title}</h2>
        <div className="relative mx-auto my-3 grid h-44 place-items-center sm:my-4 sm:h-56">
          {[[10, 20], [85, 15], [20, 80], [80, 75], [50, 5]].map(([x, y], i) => (
            <Star key={i} className="animate-twinkle absolute size-4 fill-secondary text-secondary" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.3}s` }} />
          ))}
          {!hatched ? (
            <Egg data-testid="reward-egg" className="animate-egg size-28 fill-secondary text-border sm:size-32" strokeWidth={1.5} />
          ) : pet ? (
            <img src={PET_SPRITES[pet.id]} alt={pet.name} className="animate-pop h-40 w-40 object-contain sm:h-52 sm:w-52" />
          ) : (
            <div className="animate-pop flex gap-2">{Array.from({ length: bonus }, (_, i) => <Star key={i} className="size-12 fill-secondary text-border" />)}</div>
          )}
        </div>
        <p className="font-pixel text-base leading-relaxed sm:text-lg" aria-live="polite">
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
