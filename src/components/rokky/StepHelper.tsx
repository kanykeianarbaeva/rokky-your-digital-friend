import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Target, X } from "lucide-react";
import studying from "@/assets/rokky_studying.png.asset.json";
import { breakIntoSteps, type StepPlan } from "@/lib/steps.functions";
import { useDialogA11y } from "./useDialogA11y";

type Lang = "en" | "ru";
const L = {
  en: { title: "Ask Rokky for help", q: "What task do you need to tackle?", ph: "e.g. “Prepare for the exam” or “Build the website layout”", diff: "Difficulty", imp: "Importance", d: { easy: "Easy", medium: "Medium", hard: "Hard" }, i: { normal: "Normal", important: "Important", urgent: "Urgent" }, go: "Break into steps with Rokky", thinking: "Rokky is thinking...", take: "Take into focus", all: "Apply the whole plan", step: "Quest", close: "Close", err: { busy: "Rokky is a bit busy, try again in a moment.", credits: "AI credits ran out for this app.", failed: "Rokky couldn't make a plan. Try again." } },
  ru: { title: "Помощник Рокки", q: "Какую задачу нужно решить?", ph: "например, «Подготовиться к экзамену» или «Сверстать макет сайта»", diff: "Сложность", imp: "Важность", d: { easy: "Лёгкая", medium: "Средняя", hard: "Сложная" }, i: { normal: "Обычная", important: "Важная", urgent: "Срочно" }, go: "Разбить на шаги с Рокки", thinking: "Рокки думает...", take: "Взять в фокус", all: "Применить весь план", step: "Квест", close: "Закрыть", err: { busy: "Рокки немного занят, попробуй чуть позже.", credits: "Закончились AI-кредиты приложения.", failed: "Рокки не смог составить план. Попробуй ещё раз." } },
} as const;
type Diff = "easy" | "medium" | "hard";
type Imp = "normal" | "important" | "urgent";

export function StepHelper({ lang, initial, onClose, onPick }: { lang: Lang; initial: string; onClose: () => void; onPick: (goal: string, steps: string[], index: number) => void }) {
  const t = L[lang];
  const run = useServerFn(breakIntoSteps);
  const [task, setTask] = useState(initial);
  const [difficulty, setDiff] = useState<Diff>("medium");
  const [importance, setImp] = useState<Imp>("normal");
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<StepPlan | null>(null);
  const dialogRef = useDialogA11y(onClose);
  useEffect(() => {
    if (plan) dialogRef.current?.focus({ preventScroll: true });
  }, [plan, dialogRef]);

  const submit = async () => {
    if (!task.trim() || busy) return;
    setBusy(true); setPlan(null);
    try { setPlan(await run({ data: { task, difficulty, importance, lang } })); }
    catch { setPlan({ intro: "", steps: [], error: "failed" }); }
    finally { setBusy(false); }
  };
  const chip = (on: boolean) => `pixel-btn px-3 py-1.5 font-pixel text-sm ${on ? "bg-secondary text-secondary-foreground" : "bg-muted"}`;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-background/85 p-3 sm:p-6" onClick={onClose}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t.title} tabIndex={-1} className="pixel-box max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto bg-card p-4 sm:max-h-[calc(100dvh-3rem)] sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b-[3px] border-border pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <img src={studying.url} alt="" className="pixel-box size-12 shrink-0 bg-background object-contain" />
            <h3 className="min-w-0 break-words font-pixel text-lg leading-relaxed text-primary sm:text-xl">{t.title}</h3>
          </div>
          <button data-autofocus aria-label={t.close} onClick={onClose} className="pixel-btn grid size-10 shrink-0 place-items-center bg-muted"><X className="size-4" /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
          <label className="flex flex-col gap-2">
            <span className="font-pixel text-secondary">{t.q}</span>
            <textarea value={task} onChange={(e) => { setTask(e.target.value); setPlan(null); }} placeholder={t.ph} maxLength={500} rows={5}
              className="min-h-28 resize-none border-[3px] border-border bg-muted px-3 py-2 font-semibold outline-hidden placeholder:text-muted-foreground focus:bg-input" />
          </label>
          <div className="flex flex-col gap-3">
            <p className="font-pixel text-muted-foreground">{t.diff}</p>
            <div className="flex flex-wrap gap-2">{(["easy", "medium", "hard"] as const).map((d) => <button key={d} aria-pressed={difficulty === d} onClick={() => { setDiff(d); setPlan(null); }} className={chip(difficulty === d)}>{t.d[d]}</button>)}</div>
            <p className="font-pixel text-muted-foreground">{t.imp}</p>
            <div className="flex flex-wrap gap-2">{(["normal", "important", "urgent"] as const).map((i) => <button key={i} aria-pressed={importance === i} onClick={() => { setImp(i); setPlan(null); }} className={chip(importance === i)}>{t.i[i]}</button>)}</div>
          </div>
        </div>
        {!(plan && !plan.error) && <button onClick={submit} disabled={!task.trim() || busy} className="pixel-btn mt-5 flex w-full items-center justify-center gap-2 bg-accent px-3 py-3 text-center font-pixel text-base leading-relaxed text-accent-foreground disabled:opacity-50 sm:px-4 sm:text-lg">
          {busy && <Loader2 className="size-5 animate-spin" />}{busy ? t.thinking : t.go}
        </button>}
        {plan?.error && <p className="mt-4 font-semibold text-destructive">{t.err[plan.error as keyof typeof t.err] ?? t.err.failed}</p>}
        {plan && !plan.error && (
          <div className="mt-5 flex flex-col gap-3">
            <p className="pixel-box bg-background px-4 py-3 font-semibold text-primary">{plan.intro}</p>
            {plan.steps.map((s, i) => (
              <div key={i} className="pixel-box grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 bg-muted p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
                <span className="pixel-box grid size-10 place-items-center bg-secondary font-display text-sm text-secondary-foreground">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-pixel text-xs text-muted-foreground">{t.step} {i + 1}</p>
                  <p className="font-bold">{s.title}</p>
                  <p className="text-sm text-muted-foreground">{s.detail}</p>
                </div>
                <button onClick={() => onPick(task.trim(), plan.steps.map((x) => x.title), i)} className="pixel-btn col-span-2 flex items-center justify-center gap-1 bg-primary px-3 py-2 font-pixel text-sm text-primary-foreground sm:col-span-1"><Target className="size-4" />{t.take}</button>
              </div>
            ))}
            <button onClick={() => onPick(task.trim(), plan.steps.map((x) => x.title), 0)} className="pixel-btn bg-accent px-3 py-3 font-pixel text-base leading-relaxed text-accent-foreground sm:px-4 sm:text-lg">{t.all}</button>
          </div>
        )}
      </div>
    </div>
  );
}
