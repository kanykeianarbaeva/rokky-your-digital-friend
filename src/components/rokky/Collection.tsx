import { Egg, X, Lock } from "lucide-react";
import { PETS, type Rarity } from "@/lib/collection";
import { PET_SPRITES } from "./sprites";

export type CollT = { title: string; opened: string; close: string; locked: string; unlocked: string; stars: string; rarity: Record<Rarity, string> };
const R_CLS: Record<Rarity, string> = { common: "bg-accent text-accent-foreground", rare: "bg-primary text-primary-foreground", legendary: "bg-secondary text-secondary-foreground" };

export function Collection({ unlocked, stars, t, onClose }: { unlocked: string[]; stars: number; t: CollT; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background/85 p-3" onClick={onClose}>
      <div role="dialog" aria-label={t.title} className="pixel-box flex max-h-[92vh] w-full max-w-3xl flex-col bg-card" onClick={(e) => e.stopPropagation()}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b-[3px] border-border p-4 sm:p-5">
          <div className="min-w-0">
            <h2 className="font-display text-base text-primary sm:text-lg">{t.title}</h2>
            <p className="mt-2 font-pixel text-muted-foreground">{t.opened}: {unlocked.length} / {PETS.length} · ★ {stars} {t.stars}</p>
          </div>
          <button aria-label={t.close} onClick={onClose} className="pixel-btn grid size-10 place-items-center bg-secondary text-secondary-foreground"><X className="size-5" strokeWidth={3} /></button>
        </div>
        <div className="space-y-6 overflow-y-auto p-4 sm:p-5">
          {(["common", "rare", "legendary"] as const).map((r) => (
            <section key={r}>
              <h3 className="mb-3 font-pixel text-lg text-secondary">{t.rarity[r]}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PETS.filter((p) => p.rarity === r).map((p) => {
                  const open = unlocked.includes(p.id);
                  return (
                    <article key={p.id} data-testid={`pet-${p.id}`} className="pixel-box relative flex flex-col bg-background">
                      <div className={`px-2 py-1 font-pixel text-xs ${R_CLS[r]}`}>{t.rarity[r]}</div>
                      <span className={`pixel-btn absolute right-2 top-8 grid size-7 place-items-center ${open ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{open ? <Egg className="size-4" /> : <Lock className="size-3.5" />}</span>
                      <div className="relative grid aspect-square place-items-center p-3">
                        <img src={PET_SPRITES[p.id]} alt={open ? p.name : "?"} loading="lazy" className={`max-h-full w-full object-contain ${open ? "" : "brightness-0 invert opacity-15"}`} draggable={false} />
                        {!open && <span className="absolute font-display text-3xl text-muted-foreground">?</span>}
                      </div>
                      <div className="border-t-[3px] border-border px-2 py-2 text-center">
                        <p className="font-pixel text-base">{open ? p.name : "???"}</p>
                        <p className="text-xs text-muted-foreground">{open ? t.unlocked : t.locked}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
