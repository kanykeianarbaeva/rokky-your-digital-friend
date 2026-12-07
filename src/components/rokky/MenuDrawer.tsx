import { Moon, Sun, X } from "lucide-react";
import { useDialogA11y } from "./useDialogA11y";

type Lang = "en" | "ru";
type Theme = "dark" | "light";
type MenuT = {
  menu: string;
  close: string;
  theme: string;
  dark: string;
  light: string;
  lang: string;
  langNames: Record<Lang, string>;
};

export function MenuDrawer({
  lang,
  theme,
  t,
  onClose,
  onLang,
  onTheme,
}: {
  lang: Lang;
  theme: Theme;
  t: MenuT;
  onClose: () => void;
  onLang: (lang: Lang) => void;
  onTheme: (theme: Theme) => void;
}) {
  const dialogRef = useDialogA11y<HTMLElement>(onClose);
  return (
    <div className="fixed inset-0 z-40 bg-background/75" onClick={onClose}>
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer pixel-box absolute right-0 top-0 flex h-dvh w-72 max-w-[88vw] flex-col gap-5 overflow-y-auto bg-card p-4 sm:w-80 sm:p-5"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b-[3px] border-border pb-3">
          <h2 className="min-w-0 truncate font-pixel text-xl leading-relaxed text-primary">
            {t.menu}
          </h2>
          <button
            data-autofocus
            aria-label={t.close}
            onClick={onClose}
            className="pixel-btn grid size-10 shrink-0 place-items-center bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="grid gap-2 border-b-[3px] border-border pb-5">
          <p className="font-pixel text-sm text-muted-foreground">{t.theme}</p>
          {(
            [
              ["dark", Moon],
              ["light", Sun],
            ] as const
          ).map(([key, Icon]) => (
            <button
              key={key}
              aria-pressed={theme === key}
              onClick={() => onTheme(key)}
              className={`pixel-btn flex items-center gap-3 px-3 py-2.5 text-left font-pixel ${theme === key ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              <Icon className="size-5 shrink-0" />
              {t[key]}
            </button>
          ))}
        </div>
        <div className="grid gap-2">
          <p className="font-pixel text-sm text-muted-foreground">{t.lang}</p>
          {(["en", "ru"] as const).map((item) => (
            <button
              key={item}
              aria-pressed={lang === item}
              onClick={() => onLang(item)}
              className={`pixel-btn flex items-center gap-3 px-3 py-2.5 text-left font-pixel ${lang === item ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}
            >
              <span className="border-[3px] border-border px-1 text-xs">{item.toUpperCase()}</span>
              {t.langNames[item]}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
