import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import idle from "@/assets/rokky_idle_blueberry.png.asset.json";

export const GUIDE_TARGETS = ["tasks", "timer", "collection", "helper", "menu"] as const;

const COPY = {
  ru: {
    welcome: "Привет! Я Рокки ♡", close: "Закрыть подсказки", next: "Дальше", back: "Назад", finish: "Начнём!", enter: "Перейти к сайту",
    steps: [
      { title: "Начнём с твоей цели", text: "Добавь одну или несколько задач. Выбирай любую для фокуса — порядок не важен. Готово? Отметь задачу галочкой." },
      { title: "Сосредоточимся вместе", text: "Выбери время под кнопками и нажми «Старт». Можно поставить таймер на паузу, а после фокуса — сделать перерыв. Завершённая фокус-сессия приносит 3 звезды." },
      { title: "Здесь живут твои друзья", text: "За выполненную задачу ты получишь яйцо — только один раз за каждую задачу. Нажми на яйцо сверху, чтобы посмотреть коллекцию динозавриков." },
      { title: "Большая задача? Я рядом", text: "Нажми «Спросить Рокки»: я помогу разбить задачу на маленькие шаги. Готовый план можно взять в фокус." },
      { title: "Устройся поудобнее", text: "В меню можно выбрать светлую или тёмную тему и язык. Всё готово — давай двигаться к цели без спешки!" },
    ],
  },
  en: {
    welcome: "Hi! I'm Rokky ♡", close: "Close guide", next: "Next", back: "Back", finish: "Let's begin!", enter: "Enter the site",
    steps: [
      { title: "Start with your goal", text: "Add one or several tasks. Pick any task to focus on — the order is up to you. Finished? Tick it off." },
      { title: "Let's focus together", text: "Choose a duration below the controls and press Start. Pause whenever you need, then take a break. Each completed focus session earns 3 stars." },
      { title: "Meet your new friends", text: "Completing a task earns an egg — just once per task. Press the egg at the top to see your dinosaur collection." },
      { title: "Big task? I'm here", text: "Press Ask Rokky and I'll break your task into small steps. You can take the finished plan into focus." },
      { title: "Make yourself comfortable", text: "Open the menu to choose a light or dark theme and your language. You're all set — let's work towards your goal at your own pace!" },
    ],
  },
} as const;

export function WelcomeScreen({ lang, onEnter }: { lang: "ru" | "en"; onEnter: () => void }) {
  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(onEnter, 2800);
    return () => { window.clearTimeout(timer); document.body.style.overflow = overflow; };
  }, [onEnter]);

  return (
    <div className="rokky-welcome fixed inset-0 z-[100] grid place-items-center overflow-hidden" lang={lang}>
      <div className="absolute inset-0" aria-hidden="true">
        {Array.from({ length: 85 }, (_, i) => (
          <span key={i} className={`welcome-star animate-twinkle absolute ${i % 7 === 0 ? "welcome-star-cross" : ""}`} style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 53 + 11) % 100}%`, animationDelay: `${(i % 8) * 0.3}s` }} />
        ))}
      </div>
      <Button variant="ghost" aria-label={COPY[lang].enter} onClick={onEnter} className="relative h-auto w-[min(78vw,480px)] rounded-none p-0 hover:bg-transparent focus-visible:ring-2">
        <img src={idle.url} alt={COPY[lang].welcome} fetchPriority="high" draggable={false} className="animate-rokky pixelated max-h-[70dvh] w-full object-contain" />
      </Button>
    </div>
  );
}

export function WelcomeBubble({ lang, step, onStep, onClose }: { lang: "ru" | "en"; step: number; onStep: (step: number) => void; onClose: () => void }) {
  const copy = COPY[lang];
  const current = copy.steps[step];

  useEffect(() => {
    const target = GUIDE_TARGETS[step];
    if (!target) return;
    const timer = window.setTimeout(() => {
      document.querySelector(`[data-guide="${target}"]`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [onClose]);

  if (!current) return null;
  const last = step === GUIDE_TARGETS.length - 1;

  return (
    <aside aria-label={copy.welcome} lang={lang} className="guide-bubble pixel-box fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg bg-background p-4 sm:bottom-5 sm:p-5">
      <div className="flex items-start gap-3">
        <img src={idle.url} alt="Rokky" className="pixelated hidden size-16 shrink-0 object-contain sm:block" />
        <div className="min-w-0 flex-1" aria-live="polite" aria-atomic="true">
          <p className="mb-1 font-pixel text-xs text-muted-foreground">{copy.welcome} · {step + 1} / {GUIDE_TARGETS.length}</p>
          <h2 className="font-pixel text-lg font-semibold leading-snug text-secondary">{current.title}</h2>
          <p className="mt-2 text-sm leading-relaxed">{current.text}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label={copy.close} title={copy.close} onClick={onClose} className="size-8 shrink-0 rounded-none text-muted-foreground"><X /></Button>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={step === 0} onClick={() => onStep(step - 1)} className="rounded-none font-pixel"><ArrowLeft />{copy.back}</Button>
        <Button onClick={() => last ? onClose() : onStep(step + 1)} className="pixel-btn h-11 rounded-none px-4 font-pixel">{last ? copy.finish : copy.next}{last ? <Check /> : <ArrowRight />}</Button>
      </div>
    </aside>
  );
}