import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Egg, Menu, Heart, Play, Pause, RotateCcw, Sparkles, X, Check, Lock, Moon, Sun, Plus, Trash2, Target } from "lucide-react";
import idle from "@/assets/rokky_idle_blueberry.png.asset.json";
import studying from "@/assets/rokky_studying.png.asset.json";
import tea from "@/assets/rokky_tea_break.png.asset.json";
import victory from "@/assets/rokky_victory.png.asset.json";
import { DEFAULT_FOCUS_MIN, FOCUS_CHOICES, formatTime, isFocusChoice, modeSeconds, sceneFor, type Mode, type Scene } from "@/lib/pomodoro";
import { playChime, playStep } from "./chime";
import { completeStep, doneCount, makePlan, type Plan } from "@/lib/plan";
import { sessionReward } from "@/lib/reward";
import { BONUS_STARS, pickReward, STARTER, type Pet } from "@/lib/collection";
import { addTask, clearDone, removeTask, selectTask, toggleTask, type TaskList } from "@/lib/tasks";
import { Collection } from "./Collection";
import { DurationSelect } from "./DurationSelect";
import { Reward } from "./Reward";
import { StepHelper } from "./StepHelper";

type Lang = "en" | "ru";
const T = {
  en: { tag: "your digital friend", task: "Focus Task", placeholder: "What are we working on?", complete: "Complete Task", done: "Done", focus: "Focus", short: "Short Break", long: "Long Break", start: "Start", pause: "Pause", reset: "Reset", duration: "Duration", help: "Struggling to focus? Break the task into steps with Rokky", helpBtn: "Ask Rokky", menu: "Menu", lang: "Language", theme: "Theme", dark: "Dark theme", light: "Light theme", langNames: { en: "English", ru: "Russian" }, collection: "Egg collection", eggs: "Eggs hatched", scenes: { idle: "Rokky is waiting for you", studying: "Rokky is studying with you", break: "Tea time! Rest a bit", victory: "Victory! You earned an egg!" }, coll: { title: "My Collection", opened: "Unlocked", close: "Close", locked: "Locked", unlocked: "Unlocked", stars: "stars", rarity: { common: "Common", rare: "Rare", legendary: "Legendary" } }, reward: { title: "Reward!", hatching: "The egg is hatching...", hatched: "New friend:", bonus: "Everyone is home! Bonus stars!", ok: "Yay!", rarity: { common: "Common", rare: "Rare", legendary: "Legendary" } }, goal: "Goal", stepOf: (x: number, y: number) => `Step ${x} of ${y}`, stepDone: "Complete step", allDone: "Complete whole task", resetPlan: "Reset plan", now: "Now:", aiTitle: "Rokky's step helper", aiBody: "Soon Rokky will split your task into tiny steps. For now, try: 1) define the very first action, 2) do it for 25 minutes, 3) take a break.", close: "Close", tasks: "My tasks", addPh: "New task…", add: "Add task", empty: "No tasks yet. Add one or several — finish them in any order.", focusOn: "Focus on this task", inFocus: "in focus", del: "Delete task", markDone: "Mark done", clear: "Clear completed", openCount: (n: number) => `${n} left` },
  ru: { tag: "твой цифровой друг", task: "Текущая задача", placeholder: "Над чем работаем?", complete: "Завершить задачу", done: "Выполнено", focus: "Фокус", short: "Короткий перерыв", long: "Длинный перерыв", start: "Старт", pause: "Пауза", reset: "Сброс", duration: "Длительность", help: "Трудности с фокусом? Разбей задачу на шаги с Рокки", helpBtn: "Спросить Рокки", menu: "Меню", lang: "Язык", theme: "Тема", dark: "Тёмная тема", light: "Светлая тема", langNames: { en: "English", ru: "Русский" }, collection: "Коллекция яиц", eggs: "Собрано яиц", scenes: { idle: "Рокки ждёт тебя", studying: "Рокки учится вместе с тобой", break: "Время чая! Отдохни", victory: "Победа! Ты получил яйцо!" }, coll: { title: "Коллекция", opened: "Открыто", close: "Закрыть", locked: "Заблокирован", unlocked: "Открыт", stars: "звёзд", rarity: { common: "Обычные", rare: "Редкие", legendary: "Легендарные" } }, reward: { title: "Награда!", hatching: "Яйцо вылупляется...", hatched: "Новый друг:", bonus: "Все уже дома! Бонусные звёзды!", ok: "Ура!", rarity: { common: "Обычный", rare: "Редкий", legendary: "Легендарный" } }, goal: "Цель", stepOf: (x: number, y: number) => `Шаг ${x} из ${y}`, stepDone: "Завершить шаг", allDone: "Завершить всю задачу", resetPlan: "Сбросить план", now: "Сейчас:", aiTitle: "Помощник Рокки", aiBody: "Скоро Рокки сам разобьёт задачу на маленькие шаги. А пока: 1) определи самое первое действие, 2) делай его 25 минут, 3) сделай перерыв.", close: "Закрыть", tasks: "Мои задачи", addPh: "Новая задача…", add: "Добавить задачу", empty: "Задач пока нет. Добавь одну или несколько — выполняй в любом порядке.", focusOn: "Сделать задачей в фокусе", inFocus: "в фокусе", del: "Удалить задачу", markDone: "Отметить выполненной", clear: "Убрать выполненные", openCount: (n: number) => `осталось ${n}` },
} as const;

const SPRITES: Record<Scene, string> = { idle: idle.url, studying: studying.url, break: tea.url, victory: victory.url };
const DUR_LABELS: Record<Lang, Record<number, string>> = {
  en: { 15: "15 min", 25: "25 min", 30: "30 min", 60: "1 hour", 120: "2 hours" },
  ru: { 15: "15 мин", 25: "25 мин", 30: "30 мин", 60: "1 час", 120: "2 часа" },
};
const STORE = "rokky-state-v1";
type Saved = { title: string; done: boolean; unlocked: string[]; stars: number; lang: Lang; theme?: "dark" | "light"; plan?: Plan | null; focusMin?: number; list?: TaskList };

export function RokkyApp() {
  const [lang, setLang] = useState<Lang>("ru");
  const [title, setTitle] = useState("");
  const [done, setDone] = useState(false);
  const [unlocked, setUnlocked] = useState<string[]>([STARTER]);
  const [stars, setStars] = useState(0);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [list, setList] = useState<TaskList>({ tasks: [], active: null });
  const [draft, setDraft] = useState("");
  const [coll, setColl] = useState(false);
  const [reward, setReward] = useState<{ pet: Pet | null; n: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<Mode>("focus");
  const [focusMin, setFocusMin] = useState(DEFAULT_FOCUS_MIN);
  const [runId, setRunId] = useState(0);
  const [left, setLeft] = useState(modeSeconds("focus"));
  const [running, setRunning] = useState(false);
  const [win, setWin] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [menu, setMenu] = useState(false);
  const [ai, setAi] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const t = T[lang];

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) ?? "null") as Partial<Saved> | null;
      if (s) { setTitle(s.title ?? ""); setDone(!!s.done); if (Array.isArray(s.unlocked)) setUnlocked(Array.from(new Set([STARTER, ...s.unlocked]))); setStars(s.stars ?? 0); if (s.lang) setLang(s.lang); if (s.theme === "light") setTheme("light"); if (s.list && Array.isArray(s.list.tasks)) setList(s.list); else if (s.title && !s.plan) setList(addTask({ tasks: [], active: null }, s.title)); if (isFocusChoice(s.focusMin)) { setFocusMin(s.focusMin); setLeft(s.focusMin * 60); } if (s.plan && Array.isArray(s.plan.steps) && s.plan.steps.length) setPlan(s.plan); }
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORE, JSON.stringify({ title, done, unlocked, stars, lang, theme, plan, focusMin, list } satisfies Saved));
  }, [title, done, unlocked, stars, lang, theme, plan, focusMin, list, loaded]);
  useEffect(() => { const r = document.documentElement; r.classList.toggle("light", theme === "light"); r.classList.toggle("dark", theme === "dark"); }, [theme]);

  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const giveReward = useCallback(() => {
    setReward((cur) => cur ?? { pet: pickReward(unlockedRef.current), n: Date.now() });
  }, []);
  const end = useRef<number>(0);
  const paid = useRef(false);
  useEffect(() => {
    if (!running) return;
    end.current = Date.now() + left * 1000;
    paid.current = false;
    const id = setInterval(() => {
      const r = Math.round((end.current - Date.now()) / 1000);
      if (r <= 0) {
        if (paid.current) return;
        paid.current = true;
        setLeft(0); setRunning(false); playChime();
        if (mode === "focus") { const rw = sessionReward(); setStars((s) => s + rw.stars); setConfetti((c) => c + 1); }
      } else setLeft(r);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, runId]);

  useEffect(() => { document.title = `${formatTime(left)} · Rokky`; }, [left]);

  const switchMode = (m: Mode) => { setMode(m); setRunning(false); setLeft(modeSeconds(m, focusMin)); setWin(false); };
  const reset = () => { setRunning(false); setLeft(modeSeconds(mode, focusMin)); };
  /** Changing the focus length re-times the console; breaks keep their own length. */
  const pickDuration = (m: number) => { setFocusMin(m); if (mode === "focus") { setLeft(m * 60); setRunId((n) => n + 1); } };
  const complete = useCallback(() => {
    if (done) return;
    setDone(true); setWin(true); setRunning(false); giveReward();
    setTimeout(() => setWin(false), 6000);
  }, [giveReward, done]);
  const celebrate = () => { setWin(true); setRunning(false); giveReward(); setTimeout(() => setWin(false), 6000); };
  const toggle = (id: string) => { const r = toggleTask(list, id); setList(r.list); if (r.completed) celebrate(); };
  const addDraft = () => { if (!draft.trim()) return; setList(addTask(list, draft)); setDraft(""); };
  const activeTask = list.tasks.find((x) => x.id === list.active);
  const finishGoal = () => { setList((l) => ({ tasks: l.tasks.map((x) => (x.title === title.trim() ? { ...x, done: true, rewarded: true } : x)), active: l.active && l.tasks.find((x) => x.id === l.active)?.title === title.trim() ? l.tasks.find((x) => !x.done && x.title !== title.trim())?.id ?? null : l.active })); };
  const finishStep = () => {
    if (!plan) return;
    const r = completeStep(plan);
    setPlan(r.plan);
    if (r.finished) { const already = list.tasks.some((x) => x.title === title.trim() && x.rewarded); finishGoal(); if (already) { setDone(true); setWin(true); setRunning(false); setTimeout(() => setWin(false), 6000); } else complete(); }
    else { playStep(); switchMode("focus"); }
  };
  const finishAll = () => {
    if (!plan) return;
    setPlan({ ...plan, steps: plan.steps.map((s) => ({ ...s, done: true })) });
    const already = list.tasks.some((x) => x.title === title.trim() && x.rewarded);
    finishGoal(); if (already) setDone(true); else complete();
  };
  const pickStep = (i: number) => { if (plan) { setPlan({ ...plan, active: i }); switchMode("focus"); } };
  const activeStep = plan?.steps[plan.active];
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
          <button aria-label={t.menu} onClick={() => setMenu(true)} className="pixel-btn grid size-11 place-items-center bg-primary text-primary-foreground"><Menu className="size-5" /></button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 pb-10 lg:grid-cols-[1fr_1.4fr_1fr]">
        <section className="pixel-box order-2 flex flex-col gap-4 bg-card p-5 lg:order-1">
{plan ? (<>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
            <div className="pixel-box min-w-0 bg-background px-3 py-2">
              <p className="font-pixel text-xs text-muted-foreground">{t.goal}</p>
              <p className="break-words font-bold text-secondary">{title}</p>
            </div>
            <button aria-label={t.resetPlan} title={t.resetPlan} onClick={() => { setPlan(null); setDone(false); }} className="pixel-btn grid size-9 shrink-0 place-items-center bg-muted"><X className="size-4" /></button>
          </div>
          <div>
            <p className="mb-1 font-pixel text-sm text-primary">{t.stepOf(Math.min(doneCount(plan) + 1, plan.steps.length), plan.steps.length)}</p>
            <div className="pixel-box h-5 bg-background p-0.5"><div className="h-full bg-accent transition-all" style={{ width: `${(doneCount(plan) / plan.steps.length) * 100}%` }} /></div>
          </div>
          <ol className="flex flex-col gap-2">
            {plan.steps.map((st, i) => {
              const on = i === plan.active && !st.done;
              return (
                <li key={i}><button onClick={() => pickStep(i)} aria-current={on ? "step" : undefined} className={`pixel-btn grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2 px-2 py-2 text-left ${on ? "bg-primary text-primary-foreground" : st.done ? "bg-muted" : "bg-muted opacity-60"}`}>
                  <span className={`grid size-6 place-items-center border-[3px] border-border ${st.done ? "bg-accent text-accent-foreground" : "bg-background"}`}>{st.done ? <Check className="size-3.5" strokeWidth={4} /> : on ? <span className="font-display text-[10px] text-primary">{i + 1}</span> : <Lock className="size-3 text-muted-foreground" />}</span>
                  <span className={`min-w-0 break-words text-sm font-semibold ${st.done ? "text-muted-foreground line-through" : ""}`}>{st.title}</span>
                </button></li>
              );
            })}
          </ol>
          <div className="mt-auto grid gap-2">
            <button onClick={finishStep} disabled={done} className="pixel-btn bg-secondary px-4 py-3 font-pixel text-lg text-secondary-foreground disabled:opacity-50">{t.stepDone}</button>
            <button onClick={finishAll} disabled={done} className="pixel-btn bg-muted px-4 py-2 font-pixel text-sm disabled:opacity-50">{t.allDone}</button>
            <button onClick={() => { setPlan(null); setDone(false); }} className="font-pixel text-sm text-muted-foreground underline">{t.resetPlan}</button>
          </div>
          </>) : (<>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
            <h2 className="font-pixel text-xl text-secondary">{t.tasks}</h2>
            {list.tasks.length > 0 && <span className="font-pixel text-sm text-muted-foreground">{t.openCount(list.tasks.filter((x) => !x.done).length)}</span>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); addDraft(); }} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t.addPh} aria-label={t.add} maxLength={200}
              className="min-w-0 border-[3px] border-border bg-muted px-3 py-2.5 font-semibold outline-hidden placeholder:text-muted-foreground focus:bg-input" />
            <button type="submit" aria-label={t.add} title={t.add} disabled={!draft.trim()} className="pixel-btn grid size-12 place-items-center bg-accent text-accent-foreground disabled:opacity-50"><Plus className="size-5" strokeWidth={3} /></button>
          </form>
          {list.tasks.length === 0 ? <p className="pixel-box bg-background px-3 py-4 text-center text-sm text-muted-foreground">{t.empty}</p> : (
            <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
              {[...list.tasks.filter((x) => !x.done), ...list.tasks.filter((x) => x.done)].map((x) => {
                const on = x.id === list.active;
                return (
                  <li key={x.id} className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-[3px] px-2 py-1.5 ${on ? "border-primary bg-background" : "border-border bg-muted"}`}>
                    <button role="checkbox" aria-checked={x.done} aria-label={t.markDone} onClick={() => toggle(x.id)} className={`pixel-btn grid size-7 place-items-center ${x.done ? "bg-accent text-accent-foreground" : "bg-background"}`}>{x.done && <Check className="size-4" strokeWidth={4} />}</button>
                    <button onClick={() => setList(selectTask(list, x.id))} disabled={x.done} title={x.done ? undefined : t.focusOn} aria-pressed={on} className="min-w-0 text-left disabled:cursor-default">
                      <span className={`block break-words text-sm font-semibold ${x.done ? "text-muted-foreground line-through" : ""}`}>{x.title}</span>
                      {on && <span className="flex items-center gap-1 font-pixel text-xs text-primary"><Target className="size-3" />{t.inFocus}</span>}
                    </button>
                    <button aria-label={t.del} title={t.del} onClick={() => setList(removeTask(list, x.id))} className="grid size-8 place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                  </li>
                );
              })}
            </ul>
          )}
          {list.tasks.some((x) => x.done) && <button onClick={() => setList(clearDone(list))} className="mt-auto self-start font-pixel text-sm text-muted-foreground underline">{t.clear}</button>}
          </>)}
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
          {!plan && activeTask && <p className="pixel-box bg-primary px-3 py-2 text-center font-semibold text-primary-foreground"><span className="font-pixel">{t.now}</span> {activeTask.title}</p>}
          {plan && activeStep && !activeStep.done && <p className="pixel-box bg-primary px-3 py-2 text-center font-semibold text-primary-foreground"><span className="font-pixel">{t.now}</span> {activeStep.title}</p>}
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => { if (left === 0) setLeft(modeSeconds(mode, focusMin)); setWin(false); setRunning(true); }} disabled={running} className="pixel-btn flex flex-col items-center gap-1 bg-accent py-3 font-pixel text-accent-foreground disabled:opacity-50"><Play className="size-5" />{t.start}</button>
            <button onClick={() => setRunning(false)} disabled={!running} className="pixel-btn flex flex-col items-center gap-1 bg-secondary py-3 font-pixel text-secondary-foreground disabled:opacity-50"><Pause className="size-5" />{t.pause}</button>
            <button onClick={reset} className="pixel-btn flex flex-col items-center gap-1 bg-muted py-3 font-pixel"><RotateCcw className="size-5" />{t.reset}</button>
          </div>
          {mode === "focus" && (
            <DurationSelect value={focusMin} title={t.duration} options={FOCUS_CHOICES.map((m) => ({ minutes: m, label: DUR_LABELS[lang][m] ?? `${m}` }))} onChange={pickDuration} />
          )}
        </section>

        <section className="pixel-box order-4 grid gap-4 bg-muted p-5 sm:flex sm:items-center sm:justify-between lg:col-span-3">
          <p className="flex min-w-0 items-center gap-3 font-pixel text-lg"><Sparkles className="size-6 shrink-0 text-secondary" />{t.help}</p>
          <button onClick={() => setAi(true)} className="pixel-btn shrink-0 bg-primary px-5 py-3 font-pixel text-primary-foreground">{t.helpBtn}</button>
        </section>
      </main>

      {menu && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setMenu(false)}>
          <aside role="dialog" aria-label={t.menu} onClick={(e) => e.stopPropagation()} className="animate-drawer pixel-box absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col gap-5 bg-card p-5">
            <div className="flex items-center justify-between border-b-[3px] border-border pb-3">
              <h2 className="font-display text-lg text-primary">{t.menu}</h2>
              <button aria-label={t.close} onClick={() => setMenu(false)} className="pixel-btn grid size-9 place-items-center bg-muted"><X className="size-4" /></button>
            </div>
            <div className="grid gap-2 border-b-[3px] border-border pb-5">
              <p className="font-pixel text-sm text-muted-foreground">{t.theme}</p>
              {([["dark", Moon], ["light", Sun]] as const).map(([k, I]) => (
                <button key={k} aria-pressed={theme === k} onClick={() => setTheme(k)} className={`pixel-btn flex items-center gap-3 px-3 py-2 font-pixel ${theme === k ? "bg-primary text-primary-foreground" : "bg-muted"}`}><I className="size-5" />{t[k]}</button>
              ))}
            </div>
            <div className="grid gap-2">
              <p className="font-pixel text-sm text-muted-foreground">{t.lang}</p>
              {(["en", "ru"] as const).map((l) => (
                <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)} className={`pixel-btn flex items-center gap-3 px-3 py-2 font-pixel ${lang === l ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}><span className="border-[3px] border-border px-1 text-xs">{l.toUpperCase()}</span>{t.langNames[l]}</button>
              ))}
            </div>
          </aside>
        </div>
      )}
      {coll && <Collection unlocked={unlocked} stars={stars} t={t.coll} onClose={() => setColl(false)} />}
      {reward && <Reward key={reward.n} pet={reward.pet} bonus={BONUS_STARS} victoryUrl={victory.url} t={t.reward} onClose={() => setReward(null)} onHatch={onHatch} />}
      {ai && <StepHelper lang={lang} initial={plan ? title : activeTask?.title ?? ""} onClose={() => setAi(false)} onPick={(goal, steps, idx) => { setTitle(goal || steps[idx] || ""); setPlan(makePlan(steps, idx)); setDone(false); switchMode("focus"); setAi(false); }} />}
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
