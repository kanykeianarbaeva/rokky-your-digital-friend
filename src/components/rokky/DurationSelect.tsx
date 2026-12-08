import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export type DurationOption = { minutes: number; label: string };

/** Pixel-styled dropdown: pick how long a focus session lasts. */
export function DurationSelect({ value, title, options, onChange }: {
  value: number;
  title: string;
  options: DurationOption[];
  onChange: (minutes: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", key); };
  }, [open]);

  useEffect(() => {
    if (open) box.current?.querySelector<HTMLButtonElement>("[aria-selected='true']")?.focus();
  }, [open]);

  const current = options.find((o) => o.minutes === value) ?? options[0];
  const move = (direction: 1 | -1) => {
    const items = Array.from(box.current?.querySelectorAll<HTMLButtonElement>("[role='option']") ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + direction + items.length) % items.length]?.focus();
  };
  const choose = (minutes: number) => { onChange(minutes); setOpen(false); trigger.current?.focus(); };

  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={title}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else move(e.key === "ArrowDown" ? 1 : -1); } }}
        className="pixel-btn flex w-full items-center justify-between gap-2 bg-muted px-3 py-2.5 font-sans text-base font-semibold leading-6 tabular-nums"
      >
        <span className="min-w-0 truncate text-left">{title}: {current?.label}</span>
        <ChevronDown className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label={title} onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); move(e.key === "ArrowDown" ? 1 : -1); } }} className="pixel-box absolute bottom-full z-20 mb-1 flex w-full flex-col gap-1 bg-card p-1.5">
          {options.map((o) => (
            <li key={o.minutes}>
              <button
                type="button"
                role="option"
                aria-selected={o.minutes === value}
                onClick={() => choose(o.minutes)}
                className={`pixel-btn w-full px-2 py-2 text-left font-sans text-base font-semibold leading-6 tabular-nums ${o.minutes === value ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
