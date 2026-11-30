import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Egg, Menu, Heart, Play, Pause, RotateCcw, Sparkles, X, Check } from "lucide-react";
import idle from "@/assets/rokky_idle_blueberry.png.asset.json";
import studying from "@/assets/rokky_studying.png.asset.json";
import tea from "@/assets/rokky_tea_break.png.asset.json";
import victory from "@/assets/rokky_victory.png.asset.json";
import { formatTime, modeSeconds, sceneFor, type Mode, type Scene } from "@/lib/pomodoro";
import { playChime } from "./chime";
import { BONUS_STARS, pickReward, STARTER, type Pet } from "@/lib/collection";
import { Collection } from "./Collection";
import { Reward } from "./Reward";

type Lang = "en" | "ru";
const T = {
  en: { tag: "your digital friend", task: "Focus Task", placeholder: "What are we working on?", complete: "Complete Task", done: "Done", focus: "Focus", short: "Short Break", long: "Long Break", start: "Start", pause: "Pause", reset: "Reset", help: "Struggling to focus? Break the task into steps with Rokky", helpBtn: "Ask Rokky", menu: "Menu", lang: "Language", collection: "Egg collection", eggs: "Eggs hatched", scenes: { idle: "Rokky is waiting for you", studying: "Rokky is studying with you", break: "Tea time! Rest a bit", victory: "Victory! You earned an egg!" }, coll: { title: "My Collection", opened: "Unlocked", close: "Close", locked: "Locked", unlocked: "Unlocked", stars: "stars", rarity: { common: "Common", rare: "Rare", legendary: "Legendary" } }, reward: { title: "Reward!", hatching: "The egg is hatching...", hatched: "New friend:", bonus: "Everyone is home! Bonus stars!", ok: "Yay!", rarity: { common: "Common", rare: "Rare", legendary: "Legendary" } }, aiTitle: "Rokky's step helper", aiBody: "Soon Rokky will split your task into tiny steps. For now, try: 1) define the very first action, 2) do it for 25 minutes, 3) take a break.", close: "Close" },
  ru: { tag: "твой цифровой друг", task: "Текущая задача", placeholder: "Над чем работаем?", complete: "Завершить задачу", done: "Выполнено", focus: "Фокус", short: "Короткий перерыв", long: "Длинный перерыв", start: "Старт", pause: "Пауза", reset: "Сброс", help: "Трудности с фокусом? Разбей задачу на шаги с Рокки", helpBtn: "Спросить Рокки", menu: "Меню", lang: "Язык", collection: "Коллекция яиц", eggs: "Собрано яиц", scenes: { idle: "Рокки ждёт тебя", studying: "Рокки учится вместе с тобой", break: "Время чая! Отдохни", victory: "Победа! Ты получил яйцо!" }, coll: { title: "Коллекция", opened: "Открыто", close: "Закрыть", locked: "Заблокирован", unlocked: "Открыт", stars: "звёзд", rarity: { common: "Обычные", rare: "Редкие", legendary: "Легендарные" } }, reward: { title: "Награда!", hatching: "Яйцо вылупляется...", hatched: "Новый друг:", bonus: "Все уже дома! Бонусные звёзды!", ok: "Ура!", rarity: { common: "Обычный", rare: "Редкий", legendary: "Легендарный" } }, aiTitle: "Помощник Рокки", aiBody: "Скоро Рокки сам разобьёт задачу на маленькие шаги. А пока: 1) определи самое первое действие, 2) делай его 25 минут, 3) сделай перерыв.", close: "Закрыть" },
} as const;

const SPRITES: Record<Scene, string> = { idle: idle.url, studying: studying.url, break: tea.url, victory: victory.url };
const STORE = "rokky-state-v1";
type Saved = { title: string; done: boolean; unlocked: string[]; stars: number; lang: Lang };

export function RokkyApp() {
  const [lang, setLang] = useState<Lang>("ru");
  const [title, setTitle] = useState("");
  const [done, setDone] = useState(false);
  const [unlocked, setUnlocked] = useState<string[]>([STARTER]);
  const [stars, setStars] = useState(0);
  const [coll, setColl] = useState(false);
  const [reward, setReward] = useState<{ pet: Pet | null; n: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<Mode>("focus");
  const [left, setLeft] = useState(modeSeconds("focus"));
  const [running, setRunning] = useState(false);
  const [win, setWin] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [menu, setMenu] = useState(false);
  const [ai, setAi] = useState(false);
  const t = T[lang];

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) ?? "null") as Partial<Saved> | null;
      if (s) { setTitle(s.title ?? ""); setDone(!!s.done); if (Array.isArray(s.unlocked)) setUnlocked(Array.from(new Set([STARTER, ...s.unlocked]))); setStars(s.stars ?? 0); if (s.lang) setLang(s.lang); }
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORE, JSON.stringify({ title, done, unlocked, stars, lang } satisfies Saved));
  }, [title, done, unlocked, stars, lang, loaded]);

  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const giveReward = useCallback(() => {
    setReward((cur) => cur ?? { pet: pickReward(unlockedRef.current), n: Date.now() });
  }, []);
  const end = useRef<number>(0);
  useEffect(() => {
    if (!running) return;
    end.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const r = Math.round((end.current - Date.now()) / 1000);
      if (r <= 0) { setLeft(0); setRunning(false); playChime(); if (mode === "focus") giveReward(); } else setLeft(r);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => { document.title = `${formatTime(left)} · Rokky`; }, [left]);

  const switchMode = (m: Mode) => { setMode(m); setRunning(false); setLeft(modeSeconds(m)); setWin(false); };
  const reset = () => { setRunning(false); setLeft(modeSeconds(mode)); };
  const complete = useCallback(() => {
    setDone(true); setWin(true); setRunning(false); giveReward();
    setTimeout(() => setWin(false), 6000);
  }, [giveReward]);
  const onHatch = () => {
    setConfetti((c) => c + 1);
    const p = reward?.pet;
    if (p) setUnlocked((u) => (u.includes(p.id) ? u : [...u, p.id]));
    else setStars((s) => s + BONUS_STARS);
  };
  const scene = sceneFor(mode, running, win);

  return (
    <div className="min-h-screen text-foreground">
      {confetti > 0 && <Confetti key={confetti} />}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="pixel-box grid size-11 shrink-0 place-items-center bg-secondary text-secondary-foreground"><Heart className="size-5 fill-current" /></div>
          <div className="min-w-0">
            <h1 className="font-display text-lg text-primary sm:text-xl">Rokky</h1>
            <p className="truncate font-pixel text-sm text-muted-foreground">{t.tag}</p>
          </div>
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <button aria-label={t.collection} title={t.collection} onClick={() => setColl(true)} className="pixel-btn flex h-11 items-center gap-1 bg-card px-3 font-pixel text-accent">
            <Egg className="size-5" /><span>{unlocked.length}</span>
          </button>
          <button aria-label={t.menu} onClick={() => setMenu((m) => !m)} className="pixel-btn grid size-11 place-items-center bg-primary text-primary-foreground"><Menu className="size-5" /></button>
          {menu && (
            <div className="pixel-box absolute right-0 top-14 z-30 w-48 bg-card p-3">
              <p className="mb-2 font-pixel text-sm text-muted-foreground">{t.lang}</p>
              <div className="grid grid-cols-2 gap-2">
                {(["ru", "en"] as const).map((l) => (
                  <button key={l} onClick={() => { setLang(l); setMenu(false); }} className={`pixel-btn py-1.5 font-pixel ${lang === l ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}>{l.toUpperCase()}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 pb-10 lg:grid-cols-[1fr_1.4fr_1fr]">
        <section className="pixel-box order-2 flex flex-col gap-4 bg-card p-5 lg:order-1">
          <h2 className="font-pixel text-xl text-secondary">{t.task}</h2>
          <input value={title} onChange={(e) => { setTitle(e.target.value); setDone(false); }} placeholder={t.placeholder}
            className="border-[3px] border-border bg-muted px-3 py-2.5 font-semibold outline-hidden placeholder:text-muted-foreground focus:bg-input" />
          <label className="flex cursor-pointer items-center gap-3 font-semibold">
            <button role="checkbox" aria-checked={done} onClick={() => setDone(!done)} className={`pixel-btn grid size-7 shrink-0 place-items-center ${done ? "bg-accent text-accent-foreground" : "bg-muted"}`}>{done && <Check className="size-4" strokeWidth={4} />}</button>
            <span className={done ? "text-muted-foreground line-through" : ""}>{title || t.placeholder}</span>
          </label>
          <button onClick={complete} disabled={!title.trim()} className="pixel-btn mt-auto bg-secondary px-4 py-3 font-pixel text-lg text-secondary-foreground disabled:opacity-50">{t.complete}</button>
        </section>

        <section className="pixel-box relative order-1 flex min-h-[380px] flex-col items-center justify-end overflow-hidden bg-[linear-gradient(180deg,var(--card),var(--background))] p-5 lg:order-2">
          {[[12, 15], [80, 10], [30, 30], [88, 40], [8, 55], [65, 22]].map(([x, y], i) => (
            <span key={i} className="animate-twinkle absolute size-2 bg-primary" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.4}s` }} />
          ))}
          <img src={SPRITES[scene]} alt={t.scenes[scene]} fetchPriority="high" className="animate-rokky relative z-10 w-full max-w-[340px] select-none drop-shadow-[0_10px_0_var(--border)]" draggable={false} />
          <p className="pixel-box relative z-10 mt-3 bg-background px-4 py-2 text-center font-pixel text-base text-primary">{t.scenes[scene]}</p>
        </section>

        <section className="pixel-box order-3 flex flex-col gap-4 bg-card p-5">
          <div className="grid grid-cols-3 gap-2">
            {(["focus", "short", "long"] as const).map((m) => (
              <button key={m} onClick={() => switchMode(m)} className={`pixel-btn px-1 py-2 font-pixel text-xs leading-tight sm:text-sm ${mode === m ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{t[m]}</button>
            ))}
          </div>
          <div className="pixel-box bg-background py-8 text-center font-display text-4xl tracking-widest text-accent sm:text-5xl lg:text-4xl xl:text-5xl" aria-live="polite">{formatTime(left)}</div>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => { if (left === 0) setLeft(modeSeconds(mode)); setWin(false); setRunning(true); }} disabled={running} className="pixel-btn flex flex-col items-center gap-1 bg-accent py-3 font-pixel text-accent-foreground disabled:opacity-50"><Play className="size-5" />{t.start}</button>
            <button onClick={() => setRunning(false)} disabled={!running} className="pixel-btn flex flex-col items-center gap-1 bg-secondary py-3 font-pixel text-secondary-foreground disabled:opacity-50"><Pause className="size-5" />{t.pause}</button>
            <button onClick={reset} className="pixel-btn flex flex-col items-center gap-1 bg-muted py-3 font-pixel"><RotateCcw className="size-5" />{t.reset}</button>
          </div>
        </section>

        <section className="pixel-box order-4 grid gap-4 bg-muted p-5 sm:flex sm:items-center sm:justify-between lg:col-span-3">
          <p className="flex min-w-0 items-center gap-3 font-pixel text-lg"><Sparkles className="size-6 shrink-0 text-secondary" />{t.help}</p>
          <button onClick={() => setAi(true)} className="pixel-btn shrink-0 bg-primary px-5 py-3 font-pixel text-primary-foreground">{t.helpBtn}</button>
        </section>
      </main>

      {coll && <Collection unlocked={unlocked} stars={stars} t={t.coll} onClose={() => setColl(false)} />}
      {reward && <Reward key={reward.n} pet={reward.pet} bonus={BONUS_STARS} victoryUrl={victory.url} t={t.reward} onClose={() => setReward(null)} onHatch={onHatch} />}
      {ai && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-background/80 p-4" onClick={() => setAi(false)}>
          <div role="dialog" aria-label={t.aiTitle} className="pixel-box w-full max-w-md bg-card p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-pixel text-xl text-primary">{t.aiTitle}</h3>
              <button aria-label={t.close} onClick={() => setAi(false)} className="pixel-btn grid size-9 place-items-center bg-muted"><X className="size-4" /></button>
            </div>
            <p className="leading-relaxed">{t.aiBody}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    x: Math.random() * 100, d: Math.random() * 0.8, dur: 1.8 + Math.random() * 1.6,
    c: ["var(--primary)", "var(--secondary)", "var(--accent)"][i % 3], s: 6 + Math.floor(Math.random() * 3) * 3,
  })), []);
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} className="absolute -top-4" style={{ left: `${b.x}%`, width: b.s, height: b.s, background: b.c, animation: `confetti-fall ${b.dur}s ${b.d}s linear forwards` }} />
      ))}
    </div>
  );
}
