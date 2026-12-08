import { Check, Play, Sparkles } from "lucide-react";

const COPY = {
  ru: {
    title: "Привет! Я Рокки ♡",
    intro: "Давай двигаться к цели вместе, без спешки.",
    steps: [
      "Добавь задачу, выбери время и нажми «Старт».",
      "За фокус — звёзды, за выполненную задачу — яйцо с новым другом!",
      "Задача кажется большой? Нажми «Спросить Рокки» — разложим её на шаги.",
    ],
  },
  en: {
    title: "Hi! I'm Rokky ♡",
    intro: "Let's work towards your goal together, at your own pace.",
    steps: [
      "Add a task, choose a duration and press Start.",
      "Focus earns stars; completing a task earns an egg with a new friend!",
      "Task feels big? Press Ask Rokky — we'll break it into steps.",
    ],
  },
} as const;

const ICONS = [Play, Check, Sparkles] as const;

export function WelcomeBubble({ lang }: { lang: "ru" | "en" }) {
  const copy = COPY[lang];

  return (
    <aside aria-label={copy.title} lang={lang} className="pixel-box relative z-10 mb-7 w-full max-w-[340px] shrink-0 bg-background p-3 text-left sm:p-4">
      <h2 className="font-pixel text-lg font-semibold leading-snug text-secondary">{copy.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{copy.intro}</p>
      <ul className="mt-3 space-y-2">
        {copy.steps.map((step, i) => {
          const Icon = ICONS[i];
          return (
            <li key={step} className="flex items-start gap-2 text-sm leading-relaxed">
              {Icon && <Icon aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-accent" />}
              <span className="min-w-0 break-words">{step}</span>
            </li>
          );
        })}
      </ul>
      <span aria-hidden="true" className="absolute -bottom-3 left-1/2 size-5 -translate-x-1/2 rotate-45 border-r-[3px] border-b-[3px] border-border bg-background" />
    </aside>
  );
}