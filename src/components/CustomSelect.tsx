import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string> {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: 'xs' | 'sm';
  accentColor?: 'orange' | 'red' | 'emerald';
}

export function CustomSelect<T extends string>({
  options,
  value,
  onChange,
  className = '',
  size = 'xs',
  accentColor = 'orange',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const accent = {
    orange: { ring: 'border-orange-500', bg: 'bg-orange-500/20', text: 'text-orange-300' },
    red:    { ring: 'border-red-500',    bg: 'bg-red-500/20',    text: 'text-red-300' },
    emerald:{ ring: 'border-emerald-500',bg: 'bg-emerald-500/20',text: 'text-emerald-300' },
  }[accentColor];

  const pad = size === 'xs' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2.5 text-sm';

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border ${
          open ? accent.ring : 'border-white/15'
        } bg-[#0b0b0f] ${pad} font-medium text-white transition-colors hover:border-white/30 focus:outline-none`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-white/15 bg-[#0b0b0f] shadow-2xl shadow-black/60">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-xs transition-colors ${
                  isSelected
                    ? `${accent.bg} ${accent.text} font-semibold`
                    : 'text-slate-200 hover:bg-white/[0.07]'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className={`h-3.5 w-3.5 ${accent.text}`} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
