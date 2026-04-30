"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Luggage, Minus, Plus } from "lucide-react";

export interface LuggageValue {
  cabin: number;
  checked: number;
}

interface LuggagePopoverProps {
  value: LuggageValue;
  onChange: (value: LuggageValue) => void;
}

export default function LuggagePopover({ value, onChange }: LuggagePopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const setCabin = (n: number) => onChange({ ...value, cabin: Math.max(0, Math.min(2, n)) });
  const setChecked = (n: number) => onChange({ ...value, checked: Math.max(0, Math.min(3, n)) });

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-slate-100 rounded text-slate-700 text-sm cursor-pointer"
        title="Luggage"
      >
        <Briefcase className="h-4 w-4" />
        <span className="text-xs font-semibold">{value.cabin}</span>
        <Luggage className="h-4 w-4 ml-1" />
        <span className="text-xs font-semibold">{value.checked}</span>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 w-80 rounded-lg border border-slate-200 bg-white shadow-lg p-4">
          <Row
            icon={<Briefcase className="h-5 w-5 text-slate-700" />}
            label="Cabin bag"
            sublabel="55 × 40 × 20 cm, max 8kg"
            count={value.cabin}
            onMinus={() => setCabin(value.cabin - 1)}
            onPlus={() => setCabin(value.cabin + 1)}
            minusDisabled={value.cabin <= 0}
            plusDisabled={value.cabin >= 2}
          />

          <Row
            icon={<Luggage className="h-5 w-5 text-slate-700" />}
            label="Checked bag"
            sublabel="158 cm linear, max 23kg"
            count={value.checked}
            onMinus={() => setChecked(value.checked - 1)}
            onPlus={() => setChecked(value.checked + 1)}
            minusDisabled={value.checked <= 0}
            plusDisabled={value.checked >= 3}
          />

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-1.5 rounded font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  icon,
  label,
  sublabel,
  count,
  onMinus,
  onPlus,
  minusDisabled,
  plusDisabled,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  count: number;
  onMinus: () => void;
  onPlus: () => void;
  minusDisabled?: boolean;
  plusDisabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <div className="font-medium text-sm">{label}</div>
          <div className="text-xs text-slate-500">{sublabel}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMinus}
          disabled={minusDisabled}
          className="h-7 w-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-6 text-center text-sm font-medium">{count}</span>
        <button
          type="button"
          onClick={onPlus}
          disabled={plusDisabled}
          className="h-7 w-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
